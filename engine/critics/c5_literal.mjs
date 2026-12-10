// C5 literal critic: does the picture say what the narration says? Checks the PLAN (bible + beats + scene + set files), before any camera is solved.
//   place words ("park", "school") -> the beat's set must be that kind of place     object words ("swing", "clock tower") -> the set has the piece
//   time words ("night", "sunset") -> the mood agrees                                emotion words ("scared") -> a matching face or emote happens in the beat
//   a named character -> on screen in a shot of that beat                            wardrobe -> every cast member is dressed and the colours do not collide
// Errors stop the build. Exempt a deliberate figure of speech with ir.not_literal: ["park"] on the beat. Words live in data/places.json.
const EMOTE_FACE = { shock: 'shock', recoil: 'scared', cheer: 'grin', laugh: 'laugh', knock: 'worried', tremble: 'scared', cower: 'scared', freeze: 'scared', gulp: 'worried', sob: 'cry', point: 'determined', think: 'thinking', proud: 'proud', facepalm: 'annoyed', wave: 'happy' };
const words = (t, list) => { const s = ' ' + t.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ') + ' '; return list.filter(w => s.includes(' ' + w + ' ')); };
const rgb = h => { const c = String(h || '#808080').replace('#', ''); const n = parseInt(c.length === 3 ? c.replace(/./g, x => x + x) : c, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));

export function c5({ beats, scene, bible, defs, places }) {
  const errors = [], warns = [], E = (rule, msg, beat) => errors.push({ shot: beat === undefined ? '' : `beat ${beat}`, rule, msg }), W = (rule, msg, beat) => warns.push({ shot: beat === undefined ? '' : `beat ${beat}`, rule, msg });
  const cast = Object.entries(bible.cast || {}), names = cast.map(([id, c]) => [id, [id, c.name, ...(c.aka || [])].filter(Boolean).map(x => String(x).toLowerCase().replace(/ \(.*\)$/, '')).filter(x => !['me', 'i', 'narrator', 'we'].includes(x))]).filter(([id, ns]) => ns.length);
  const kindsOf = def => new Set([...(def.pieces || []).map(p => p.kind), ...(def.pieces || []).flatMap(p => p.id ? [p.id] : []), ...Object.keys(bible.props || {}), ...Object.values(bible.props || {}).map(x => x.kind).filter(Boolean)]);
  const seenFaces = new Set(); let prevWorld = null;
  scene.beats.forEach((b, i) => {
    const line = beats[i]?.line || '', w = scene.worlds[b.world], def = defs[w.set]; if (!def) return E('set_missing', `world ${b.world} uses set "${w.set}" which does not exist (engine/sets/)`, i);
    const free = new Set((b.ir?.not_literal || []).map(x => x.toLowerCase())), mood = b.mood || w.mood, tags = new Set([w.set, ...(def.tags || [])]), kinds = kindsOf(def);
    // places
    for (const word of words(line.replace(/\bin this town\b/gi, ' '), Object.keys(places.places))) { if (free.has(word)) continue; const ok = places.places[word]; if (!ok.some(t => tags.has(t) || kinds.has(t))) E('place_mismatch', `the line says "${word}" but this beat is in set "${w.set}" (${[...tags].slice(0, 6).join(', ')}). Use a ${word} set, move the line, or add ir.not_literal:["${word}"] if it is a figure of speech`, i); }
    // objects
    for (const word of words(line, Object.keys(places.objects))) { if (free.has(word)) continue; const ok = places.objects[word]; if (!ok.some(k => kinds.has(k) || tags.has(k))) E('object_missing', `the line says "${word}" but set "${w.set}" has no ${ok.join(' / ')} (and no prop of that name). Add the piece to the set, or ir.not_literal:["${word}"]`, i); }
    // time of day
    for (const word of words(line, Object.keys(places.time))) { if (free.has(word)) continue; if (!places.time[word].includes(mood)) E('time_mismatch', `the line says "${word}" but the mood is "${mood}" (needs ${places.time[word].join(' / ')})`, i); }
    // emotions: a face or an emote that reads as that feeling must happen in the beat
    const faces = new Set(); for (const a of b.do || []) { if (a.act === 'face') faces.add(a.v); if (a.act === 'emote') { faces.add(a.face || EMOTE_FACE[a.kind]); } } for (const pl of Object.values(b.place || {})) if (pl.face_expr) faces.add(pl.face_expr);
    faces.delete(undefined); faces.forEach(f => seenFaces.add(f));
    const feel = words(line, Object.keys(places.emotions)).filter(x => !free.has(x));
    if (feel.length && !faces.size) E('emotion_unshown', `the line says "${feel[0]}" but no face or emote happens in this beat. Add face(who, '${places.emotions[feel[0]][0]}') on that word`, i);
    else if (feel.length && !feel.some(f => places.emotions[f].some(x => faces.has(x)))) W('emotion_mismatch', `the line says "${feel.join(', ')}" but the faces in this beat are ${[...faces].join(', ')}: expected one of ${places.emotions[feel[0]].join(', ')}`, i);
    // a named character must be on screen
    const onScreen = new Set([...Object.keys(b.place || {}), ...(b.shots || []).flatMap(s => s.subjects || []), ...(b.shots || []).flatMap(s => s.foreground || [])]);
    for (const [id, ns] of names) if (!onScreen.has(id) && !free.has(id) && words(line, ns).length) E('named_not_shown', `the line names "${words(line, ns)[0]}" but ${id} is in no shot of this beat. Put them in a shot's subjects (a reaction shot is enough)`, i);
    // something must move: every beat has at least one act that is acting (not only camera)
    if (!(b.do || []).some(a => ['face', 'emote', 'arm', 'body', 'stance', 'walk', 'turn', 'lookat', 'event', 'hide', 'peek', 'door', 'jump', 'reach', 'speak'].includes(a.act))) W('beat_static', 'no acting in this beat (no face, gesture, posture, walk or look): the people will stand like props', i);
    if (prevWorld && prevWorld !== b.world && !words(line, [...Object.keys(places.places), ...Object.keys(places.time), 'then', 'later', 'next', 'inside', 'outside', 'back', 'home', 'finally', 'morning', 'tonight', 'tomorrow', 'next day', 'that night', 'minutes', 'hours', 'days', 'week']).length) W('place_change_unsaid', `the place changes to "${w.set}" but the line never says where or when: the viewer will not know why it cut`, i);
    prevWorld = b.world;
  });
  // wardrobe and cast
  const hues = [];
  for (const [id, c] of cast) {
    const L = c.look || {}; if (!L.top || !L.pants || !L.hair) W('wardrobe_missing', `${id}: dress every character on purpose (look.top, look.pants, look.hair and one accessory in wear[]); the default outfit makes everyone a stranger`);
    if (!c.name && !c.role) W('cast_unnamed', `${id}: give name and role (who they are, what they want): the actor needs a reason to move`);
    hues.push([id, rgb(L.top?.color), rgb(L.pants?.color), !!c.extra]);
  }
  for (let a = 0; a < hues.length; a++) for (let b = a + 1; b < hues.length; b++) if (!(hues[a][3] && hues[b][3]) && dist(hues[a][1], hues[b][1]) < 70) W('wardrobe_collision', `${hues[a][0]} and ${hues[b][0]} wear nearly the same top colour: a viewer cannot tell them apart at phone size (hero gets a colour nobody else wears)`);
  if (seenFaces.size < 6) W('face_variety', `only ${seenFaces.size} different faces in the whole story (${[...seenFaces].join(', ')}); a feeling that changes needs a face that changes`);
  return { ok: !errors.length, errors, warns, faces: [...seenFaces] };
}
