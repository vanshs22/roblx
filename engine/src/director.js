// Story events -> acting + camera. A beat's `events` list names WHAT HAPPENS ("knock_door", "run_to", "hide_behind", "hear", "search", "pickup",
// "open_door"); each handler runs the acting primitives in order (so durations are real, not guessed) and emits the shots a viewer needs to
// understand the event with the sound off: establish the place, follow the approach, show the contact, insert on the object, show the reaction.
// io = { t, act(a)->end time, shot(t, intent), beatT1, pos(id), tl }. Shots get absolute times; compile.js merges them with the beat's own shots.
const S = (subjects, size, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', purpose, ...o });
const house = door => door.replace(/_door$/, '');
const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
const VIEW = { back: { back: true }, profile: { profile: true }, front: {} };   // where the camera stands relative to the way the character faces/moves

export const EVENTS = {
  // He walks up the path, stops at the door, knocks, waits, and (optionally) the door opens or stays shut.
  knock_door(ev, io) {
    const { who, door } = ev, t0 = io.t; let tv = t0; for (const v of ev.via || []) tv = io.act({ act: 'approach', who, to: v, t: tv, run: ev.run, speed: ev.speed }); const A = io.act({ act: 'approach', who, to: door, t: tv, run: ev.run, speed: ev.speed, lateral: ev.lateral }), k0 = A + 0.15, K = io.act({ act: 'knock', who, door, n: ev.n ?? 3, t: k0, face: ev.face, side: ev.side, lateral: ev.lateral });
    let end = K;
    if (ev.then === 'open') { const d0 = K + 0.5; io.act({ act: 'door', door, t: d0, to: 1.5, dur: 0.9 }); end = d0 + 0.9; }
    if (ev.then === 'locked') { const R = io.act({ act: 'rattle', who, door, t: K + 0.35, side: ev.side === 'L' ? 'R' : 'L', face: 'scared', lateral: ev.lateral }); end = R; }
    if (ev.shots === false) return end;
    const dur = A - t0, est = clamp(dur * 0.45, 0.7, 1.2);
    io.shot(t0, S(house(door), 'landmark', `establish the house and its front door before ${who} arrives`, { angle: 'eye', newPlace: ev.newPlace, move: { kind: 'push', amount: 0.05 } }));
    if (dur > 1.3) io.shot(t0 + est, S([who, door], 'wide', `${who} walks up to the door: seen over his shoulder, so the viewer sees where he is going`, { back: true, move: { kind: 'push', amount: 0.04 } }));
    io.shot(Math.max(t0 + est + 0.5, k0 - 0.35), S([who, door], 'full', `${who} stops at the door, raises his fist and knocks (over the shoulder)`, { back: true, hold: false }));
    io.shot(k0 - 0.1, S([who, door], 'medium', `insert: the fist hits the door, it shudders`, { angle: 'eye', move: false, back: true }));
    io.shot(K + 0.2, S(who, 'face', ev.then === 'locked' ? `${who} rattles the handle: locked` : `${who} waits, listening`, { crop: true, hold: true, profile: true }));
    if (ev.then === 'open') io.shot(K + 0.55, S([who, door], 'wide', 'the door swings open', { back: true, hold: true }));
    return end;
  },
  // One or more characters run to a destination (a door, a mark or a point). Tracking from the side, then the destination.
  run_to(ev, io) {
    const who = [].concat(ev.who), t0 = io.t; let end = t0;
    who.forEach((id, k) => { let t = t0 + k * 0.1; for (const v of ev.via || []) t = io.act({ act: 'approach', who: id, to: v, t, run: ev.run !== false, speed: ev.speed, spill: ev.spill }); end = Math.max(end, io.act({ act: 'approach', who: id, to: ev.to, t, run: ev.run !== false, speed: ev.speed, spill: ev.spill, lateral: ev.laterals?.[k] })); });
    if (ev.shots === false) return end;
    const legs = io.legEnds(who[0], t0), starts = [t0, ...legs.slice(0, -1)];   // one shot per leg of the path, each with the camera on the side that shows it
    starts.forEach((ts, k) => io.shot(ts, S(k === 0 && ev.view === 'front' ? who[0] : k > 0 && /_door$/.test(String(ev.to)) ? who[0] : who, 'wide', `${who.join(' and ')} ${ev.run !== false ? 'run' : 'walk'} (leg ${k + 1}): the viewer sees the ground they cover and where they are heading`, { ...VIEW[k === 0 ? (ev.view || 'profile') : (/_door$/.test(String(ev.to)) ? 'back' : 'profile')] })));
    if (ev.dest) io.shot(Math.max(t0 + 0.7, end - 0.8), S(ev.dest, 'landmark', 'the destination comes into view', { move: { kind: 'push', amount: 0.05 } }));
    return end;
  },
  // Run to cover, crouch behind it, peek. `from` is where the threat will be.
  hide_behind(ev, io) {
    const who = [].concat(ev.who), t0 = io.t; let end = t0;
    who.forEach((id, k) => { io.act({ act: 'hide', who: id, behind: ev.cover, from: ev.from, via: ev.viaBy?.[id] ?? ev.via, t: t0 + k * 0.08, offset: ev.offsets?.[k] ?? (k ? -0.5 : 0.4), facing: ev.facing ?? 0, stance: ev.stance }); end = Math.max(end, io.hidEnd(id)); });
    if (ev.peek) end = io.act({ act: 'peek', who: ev.peek.who ?? who[0], side: ev.peek.side || 'R', t: end + (ev.peek.after ?? 0.6), dur: ev.peek.dur ?? 0.8, face: 'scared' });
    if (ev.shots === false) return end;
    const legs = io.legEnds(who[0], t0);   // one shot per stretch of the path: head-on while he leaves, side-on along the street, from behind into the alley
    io.shot(t0, S(who[0], 'wide', `${who[0]} runs for the cover: he leaves the doorstep toward the street`, { ...VIEW[ev.view || 'front'] }));
    if (legs.length > 1) io.shot(legs[0], S(who[0], 'wide', `${who[0]} sprints along the pavement toward the alley`, { profile: true }));
    if (legs.length > 2) { io.shot(legs[1], S(ev.coverLandmark || who[0], ev.coverLandmark ? 'landmark' : 'wide', `${who[0]} turns into the alley: the dark gap beside the bakery`, { angle: 'eye', insert: !!ev.coverLandmark, anchor: false }));   // short cutaway on the place
      io.shot(Math.min(legs[1] + 1.3, end - 1.0), S(who[0], 'wide', `${who[0]} slips down the alley toward the cover`, { cover: true, back: true })); }
    io.shot(end - 0.1, S(who, who.length > 1 ? 'wide' : 'full', `${who.join(' and ')} drop behind the cover: only heads show`, { cover: true, hold: true }));
    return end;
  },
  // A sound: freeze, head snaps toward the source, the face drops. Optional cutaway to the source landmark.
  hear(ev, io) {
    const t0 = io.t, E = io.act({ act: 'hear', who: ev.who, from: ev.from, t: t0, face: ev.face });
    if (ev.shots === false) return E;
    io.shot(t0, S(ev.who, 'face', `${ev.who} hears something`, { crop: true, hold: true, cover: ev.cover, profile: true }));
    if (ev.source) io.shot(t0 + 0.55, S(ev.source, 'landmark', 'what the sound comes from (nothing visible yet)', { angle: 'low', hold: true }));
    return E;
  },
  // Look around: head sweeps to each spot, with a pause; used for "searching" and "checking".
  search(ev, io) {
    const t0 = io.t; let t = t0;
    for (const sp of ev.spots) { t = io.act({ act: 'lookat', who: ev.who, at: sp, t, dur: 0.4, face: ev.face || 'worried' }) + (ev.pause ?? 0.45); }
    if (ev.shots !== false) { io.shot(t0, S(ev.who, 'full', `${ev.who} searches`, { cover: ev.cover })); io.shot(t0 + (t - t0) * 0.5, S(ev.who, 'face', `${ev.who} scans`, { crop: true, profile: true })); }
    return t;
  },
  pickup(ev, io) {
    const t0 = io.t, E = io.act({ act: 'pickup', who: ev.who, prop: ev.prop, t: t0, side: ev.side });
    if (ev.shots !== false) { io.shot(t0, S(ev.who, 'full', `${ev.who} reaches for the ${ev.prop} and picks it up`, { cover: true })); io.shot(t0 + 0.8, S(ev.who, 'face', `${ev.who} looks at it`, { crop: true, profile: true })); }
    return E;
  },
  // Approach, take the handle, swing the door open (hand follows the handle), optionally step through.
  open_door(ev, io) {
    const { who, door } = ev, t0 = io.t, A = io.act({ act: 'approach', who, to: door, t: t0 }), O = io.act({ act: 'opendoor', who, door, t: A + 0.1, to: ev.to ?? 1.5 });
    if (ev.shots !== false) { io.shot(t0, S(house(door), 'landmark', 'the door', { newPlace: ev.newPlace })); io.shot(A - 0.2, S([who, door], 'full', `${who} takes the handle and opens the door`, { back: true })); io.shot(O - 0.5, S(door, 'landmark', 'the door swings open on a lit hall', { hold: true })); }
    return O;
  },
};
export function expandEvents(ev, io) { const h = EVENTS[ev.ev]; if (!h) throw new Error(`unknown event "${ev.ev}" (known: ${Object.keys(EVENTS).join(', ')})`); return h(ev, io); }
