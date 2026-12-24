import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {dirname, isAbsolute, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {BED_NAMES, SOUND_NAMES} from '../sound/synth.mjs';
import {expandCamera} from './camera-moves.mjs';
import {mouthsFor} from './mouths.mjs';

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLACES = join(KIT, 'library', 'places');
const SHARED_FACES = join(KIT, 'library', 'faces.json');
const SHARED_BUILDS = join(KIT, 'library', 'builds');
const SHARED_PIECES = join(KIT, 'library', 'pieces');

const fail = (message) => {
	throw new Error(message);
};

const readJson = (path) => {
	if (!existsSync(path)) fail(`There is no file at ${path}.`);
	try {
		return JSON.parse(readFileSync(path, 'utf8').replace(/^﻿/, ''));
	} catch (error) {
		return fail(`${path} is not valid JSON: ${error.message}`);
	}
};

const allow = (object, keys, where) => {
	if (object === null || typeof object !== 'object' || Array.isArray(object)) fail(`${where} must be written as { ... }.`);
	for (const key of Object.keys(object)) if (!keys.includes(key)) fail(`${where}: "${key}" is not a field here. The fields are ${keys.join(', ')}.`);
	return object;
};

const need = (object, keys, where) => {
	for (const key of keys) if (object[key] === undefined) fail(`${where}: "${key}" is missing.`);
	return object;
};

const spoken = (word) => word.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9'*-]/g, '');

const captionText = (word, shown) => {
	const changed = shown[spoken(word)];
	if (changed !== undefined) return changed;
	return word.replace(/[.,!?;:"“”()]+$/g, '').replace(/^["“”(]+/g, '');
};

// up to three words that belong together stand in one caption; a stop, a comma or a silence ends it
const phrases = (words, shown, most = 3) => {
	const out = [];
	words.forEach((word, i) => {
		const last = out.at(-1);
		const before = words[i - 1];
		const fits = last && last.length < most && [...last, word].map((each) => captionText(each.text, shown)).join(' ').length <= 15;
		if (fits && !/[.,!?;:]["”]?$/.test(before.text) && word.start - before.start < 0.9) last.push(word);
		else out.push([word]);
	});
	return out;
};

const GARMENT = ['kind', 'colour', 'trim', 'second', 'text', 'emblem'];

const readCast = (path) => {
	const cast = readJson(path);
	for (const [who, entry] of Object.entries(cast)) {
		const where = `cast "${who}"`;
		allow(entry, ['skin', 'hair', 'eyes', 'top', 'legs', 'shoes', 'soles', 'feet', 'hat', 'extras', 'height', 'build'], where);
		if (!entry.skin || !entry.top || !entry.legs || !entry.hair) fail(`${where} is unfinished. Every figure needs skin, hair, top and legs. Use {"style": "bald", "colour": "#000000"} for no hair.`);
		allow(entry.hair, ['style', 'colour', 'band'], `${where} hair`);
		need(entry.hair, ['style', 'colour'], `${where} hair`);
		for (const part of ['top', 'legs', 'hat']) if (entry[part]) need(allow(entry[part], GARMENT, `${where} ${part}`), ['kind', 'colour'], `${where} ${part}`);
		if (entry.extras && !Array.isArray(entry.extras)) fail(`${where} extras must be a list such as [{"kind": "backpack", "colour": "#d24b3e"}].`);
		for (const extra of entry.extras ?? []) need(allow(extra, ['kind', 'colour'], `${where} extras`), ['kind'], `${where} extras`);
		if (entry.feet) {
			need(allow(entry.feet, ['kind', 'colour', 'trim', 'size', 'off'], `${where} feet`), ['kind'], `${where} feet`);
			if (entry.feet.off && !['left', 'right'].includes(entry.feet.off)) fail(`${where} feet: "off" is "left" or "right", the foot with nothing on it.`);
			if (entry.feet.size !== undefined && !(entry.feet.size >= 1 && entry.feet.size <= 1.6)) fail(`${where} feet: "size" is how large boots are, from 1 to 1.6.`);
		}
		if (entry.height !== undefined && !(entry.height >= 0.1 && entry.height <= 40)) fail(`${where}: height is a size next to a normal figure, from 0.1 to 40, where 1 is normal.`);
	}
	return cast;
};

const PART = ['name', 'shape', 'size', 'at', 'on', 'joint', 'turn', 'colour', 'trim', 'look', 'kind', 'face', 'pair', 'round', 'about', 'when', 'shadow', 'swing'];
const FACE_FIELDS = ['eyes', 'size', 'raise', 'across', 'side', 'draw'];
const FACE_DRAWS = ['eyes', 'brows', 'mouth'];
const DRAWN_UNASKED = ['eyes', 'brows'];
const FACE_SIDES = ['front', 'back', 'left', 'right', 'top', 'bottom', 'out'];
const SWING_FIELDS = ['axis', 'size', 'speed', 'phase', 'while'];
const SWING_TIMES = ['always', 'moving', 'standing', 'flying'];

const readPartFace = (face, where) => {
	if (face === undefined || face === true || face === false) return face === true ? {} : null;
	allow(face, FACE_FIELDS, `${where} face`);
	if (face.draw !== undefined && (!Array.isArray(face.draw) || !face.draw.length || face.draw.some((each) => !FACE_DRAWS.includes(each)))) fail(`${where} face: "draw" lists the parts of the kit's face to draw: ${FACE_DRAWS.join(', ')}. Leave "face" out to draw none, or draw a face of your own.`);
	if (face.side !== undefined && !FACE_SIDES.includes(face.side)) fail(`${where} face: "side" is ${FACE_SIDES.join(', ')}.`);
	return face;
};

const readSwing = (swing, where) => {
	if (swing === undefined || swing === null) return null;
	allow(swing, SWING_FIELDS, `${where} swing`);
	if (swing.axis !== undefined && !['x', 'y', 'z'].includes(swing.axis)) fail(`${where} swing: "axis" is "x" (forward and back), "y" (turning round) or "z" (side to side).`);
	if (swing.while !== undefined && !SWING_TIMES.includes(swing.while)) fail(`${where} swing: "while" is ${SWING_TIMES.join(', ')}.`);
	return {axis: swing.axis ?? 'x', size: swing.size ?? 30, speed: swing.speed ?? 1, phase: swing.phase ?? 0, while: swing.while ?? 'always'};
};
const LIMBS = ['leg', 'arm'];

const triple = (value, where, field) => {
	if (!Array.isArray(value) || value.length !== 3 || value.some((v) => typeof v !== 'number')) fail(`${where}: "${field}" is three numbers [x, y, z] in metres.`);
	return value;
};

const nearestFace = (part, toward) => {
	const faces = [0, 1, 2].flatMap((axis) => [-1, 1].map((sign) => {
		const spot = [...part.at];
		spot[axis] += (sign * part.size[axis]) / 2;
		return spot;
	}));
	return faces.reduce((best, spot) => (Math.hypot(...spot.map((v, k) => v - toward[k])) < Math.hypot(...best.map((v, k) => v - toward[k])) ? spot : best));
};

const readBuild = (path, name) => {
	const raw = allow(readJson(path), ['parts', 'about', 'ground', 'shadow'], path);
	if (!Array.isArray(raw.parts) || !raw.parts.length) fail(`${path}: "parts" is a list of the shapes the build is made of.`);
	if (raw.parts.length > 80) fail(`${path}: 80 parts is the most. Blocky builds read best with 6 to 30.`);
	const written = raw.parts.map((entry, i) => {
		const where = `${path} part ${i + 1}${entry.name ? ` (${entry.name})` : ''}`;
		need(allow(entry, PART, where), ['name', 'size', 'at', 'colour'], where);
		triple(entry.size, where, 'size');
		if (entry.size.some((v) => v <= 0)) fail(`${where}: every number in "size" must be above 0.`);
		triple(entry.at, where, 'at');
		if (entry.turn !== undefined) triple(entry.turn, where, 'turn');
		if (entry.joint !== undefined) triple(entry.joint, where, 'joint');
		if (entry.pair && Math.abs(entry.at[0]) < 0.001) fail(`${where}: a "pair" needs an x that is not 0; the kit makes the other one at the same distance on the other side.`);
		readPartFace(entry.face, where);
		readSwing(entry.swing, where);
		if (entry.when !== undefined && (!Array.isArray(entry.when) || entry.when.some((each) => typeof each !== 'string'))) fail(`${where}: "when" is a list of face names; the part shows only while the build has one of those faces.`);
		return entry;
	});
	const pairs = new Set(written.filter((entry) => entry.pair).map((entry) => entry.name));
	const sideName = (base, side) => `${base}_${side}`;
	const expanded = written.flatMap((entry) => {
		const face = readPartFace(entry.face, path);
		const base = {name: entry.name, shape: entry.shape ?? 'box', size: entry.size, at: entry.at, on: entry.on ?? null, joint: entry.joint ?? null, turn: entry.turn ?? [0, 0, 0], colour: entry.colour, trim: entry.trim ?? entry.colour, look: entry.look ?? 'plain', kind: entry.kind ?? (entry.on ? 'fixed' : 'body'), face: face && {eyes: face.eyes ?? 'round', size: face.size ?? 0.9, raise: face.raise ?? 0, across: face.across ?? 0, side: face.side ?? 'front', draw: face.draw ?? DRAWN_UNASKED}, round: entry.round ?? 0.12, when: entry.when ?? null, shadow: entry.shadow !== false, swing: readSwing(entry.swing, path)};
		if (!entry.pair) return [{...base, on: base.on && pairs.has(base.on) ? fail(`${path} part "${entry.name}": it is on "${base.on}", which is a pair. Say which side: "${base.on}_left" or "${base.on}_right", or make this part a pair too.`) : base.on}];
		return [['left', 1], ['right', -1]].map(([side, sign]) => {
			const m = sign * Math.sign(entry.at[0]);
			return {...base, name: sideName(entry.name, side), at: [entry.at[0] * m, entry.at[1], entry.at[2]], joint: entry.joint ? [entry.joint[0] * m, entry.joint[1], entry.joint[2]] : null, turn: m > 0 ? base.turn : [base.turn[0], -base.turn[1], -base.turn[2]], on: base.on && pairs.has(base.on) ? sideName(base.on, side) : base.on};
		});
	});
	const byName = new Map();
	for (const part of expanded) {
		if (byName.has(part.name)) fail(`${path}: two parts are called "${part.name}".`);
		byName.set(part.name, part);
	}
	for (const part of expanded) {
		if (part.on && !byName.has(part.on)) fail(`${path} part "${part.name}": "on" names "${part.on}", which is not a part. Parts: ${[...byName.keys()].join(', ')}.`);
		const seen = new Set([part.name]);
		for (let at = part.on; at; at = byName.get(at).on) {
			if (seen.has(at)) fail(`${path} part "${part.name}": its "on" goes round in a circle.`);
			seen.add(at);
		}
	}
	const parts = expanded.map((part) => {
		const parent = part.on ? byName.get(part.on) : null;
		const joint = part.joint ?? (LIMBS.includes(part.kind) ? [part.at[0], part.at[1] + part.size[1] / 2, part.at[2]] : !parent || ['wheel', 'body'].includes(part.kind) ? part.at : nearestFace(part, parent.at));
		return {...part, joint};
	});
	return {name, parts, ground: raw.ground !== false, shadow: raw.shadow !== false};
};

const readPiece = (path, name) => {
	const source = readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
	if (/^\s*import\s/m.test(source)) fail(`${path}: a piece gets everything from "kit" and "THREE", so it has no import lines. Use kit.THREE, kit.box and the rest.`);
	try {
		new Function('kit', 'THREE', source.replace(/export\s+default/, 'return'));
	} catch (error) {
		fail(`${path} has a mistake in its code: ${error.message}`);
	}
	return {name, parts: [], piece: source};
};

const readBuilds = (folder) => {
	const out = {};
	const own = new Map();
	for (const [where, ending, read] of [[SHARED_BUILDS, '.json', readBuild], [SHARED_PIECES, '.js', readPiece], [join(folder, 'builds'), '.json', readBuild], [join(folder, 'pieces'), '.js', readPiece]]) {
		if (!existsSync(where)) continue;
		for (const file of readdirSync(where).filter((each) => each.endsWith(ending))) {
			const name = file.slice(0, -ending.length);
			const path = join(where, file);
			if (where.startsWith(folder) && own.has(name)) fail(`"${name}" is both ${own.get(name)} and ${path}. Give one of them another name.`);
			if (where.startsWith(folder)) own.set(name, path);
			out[name] = read(path, name);
		}
	}
	return out;
};

const THING = ['thing', 'name', 'at', 'turn', 'scale', 'colour', 'trim', 'text', 'size', 'held_by', 'hand', 'repeat', 'spins', 'weight', 'carry', 'worn'];
const CARRIES = ['hand', 'both', 'shoulder', 'under_arm', 'drag'];

const spot3 = (at, where) => {
	if (!Array.isArray(at) || at.length < 2 || at.length > 3 || at.some((v) => typeof v !== 'number')) fail(`${where}: "at" is [x, z] on the ground, or [x, height, z].`);
	return at.length === 2 ? [at[0], 0, at[1]] : at;
};

const readThings = (list, where) =>
	(list ?? []).flatMap((entry, i) => {
		const here = `${where} thing ${i + 1}${entry.thing ? ` (${entry.thing})` : ''}`;
		need(allow(entry, THING, here), ['thing'], here);
		if (!entry.held_by) need(entry, ['at'], here);
		const onPart = Boolean(entry.held_by) && String(entry.held_by).includes('.');
		if (onPart && entry.at !== undefined) triple(entry.at, here, 'at');
		const at = entry.held_by ? (onPart && entry.at ? entry.at : [0, 0, 0]) : spot3(entry.at, here);
		const base = {thing: entry.thing, name: entry.name, at, turn: entry.turn ?? 0, scale: entry.scale ?? 1, colour: entry.colour, trim: entry.trim, text: entry.text, size: entry.size, spins: entry.spins, weight: entry.weight, carry: entry.carry, worn: entry.worn};
		if (entry.weight !== undefined && !(entry.weight >= 0 && entry.weight <= 1)) fail(`${here}: "weight" goes from 0 (a feather) to 1 (as much as one person can lift).`);
		if (entry.carry && !CARRIES.includes(entry.carry)) fail(`${here}: "carry" is one of ${CARRIES.join(', ')}.`);
		if (entry.held_by) {
			if (!entry.name) fail(`${here}: a held thing needs a "name".`);
			return [{...base, held: {who: entry.held_by, hand: entry.hand ?? 'right'}}];
		}
		if (!entry.repeat) return [base];
		const {count, step} = need(allow(entry.repeat, ['count', 'step'], here), ['count', 'step'], here);
		const by = spot3(step, `${here} step`);
		return Array.from({length: count}, (_, k) => ({...base, at: at.map((v, axis) => v + by[axis] * k)}));
	});

const PLACE = ['base', 'leave_out', 'indoors', 'ceiling', 'sunset_over', 'ground', 'far', 'backdrop', 'things', 'scatter', 'ambience', 'about'];

export const placeNames = () => readdirSync(PLACES).map((file) => file.replace('.json', ''));

const placeFile = (name, folder) => {
	const own = isAbsolute(name) ? name : resolve(folder, name);
	if (name.endsWith('.json')) return own;
	const shared = join(PLACES, `${name}.json`);
	if (existsSync(shared)) return shared;
	return fail(`There is no place called "${name}". The kit has ${placeNames().join(', ')}. For your own, give its file, such as "places/${name}.json".`);
};

const readFar = (far, path) => {
	if (far === undefined || far === null) return null;
	const given = typeof far === 'string' ? {surface: far} : far;
	need(allow(given, ['surface', 'colour'], `${path} far`), ['surface'], `${path} far`);
	return given;
};

const readPlace = (name, folder) => {
	const path = placeFile(name, folder);
	const raw = allow(readJson(path), PLACE, path);
	const base = raw.base ? readPlace(raw.base, dirname(path)) : {indoors: false, ground: [], backdrop: [], things: [], scatter: []};
	if (raw.ambience && !BED_NAMES.includes(raw.ambience)) fail(`${path}: "ambience" is one of ${BED_NAMES.join(', ')}.`);
	const without = (list, key) => list.filter((entry) => !(raw.leave_out ?? []).includes(entry[key]));
	const ground = (raw.ground ?? []).map((entry) => {
		need(allow(entry, ['surface', 'colour', 'size', 'at', 'lift', 'wet', 'shore'], `${path} ground`), ['surface', 'size'], `${path} ground`);
		return {at: [0, 0], lift: 0, wet: 0, ...entry};
	});
	return {
		name,
		indoors: raw.indoors ?? base.indoors,
		ceiling: raw.ceiling ?? base.ceiling,
		ambience: raw.ambience ?? base.ambience ?? null,
		sunset_over: raw.sunset_over ?? base.sunset_over ?? 'back',
		ground: ground.length ? ground : base.ground,
		far: readFar(raw.far, path) ?? base.far ?? null,
		backdrop: [...without(base.backdrop, 'kind'), ...(raw.backdrop ?? [])],
		things: [...without(base.things, 'thing'), ...readThings(raw.things, path)],
		scatter: [...without(base.scatter, 'kind'), ...(raw.scatter ?? []).map((entry) => need(allow(entry, ['kind', 'count', 'area', 'size', 'colour', 'seed'], `${path} scatter`), ['kind', 'count', 'area'], `${path} scatter`))],
	};
};

const clockFor = (words, shot) => {
	const inside = words.filter((word) => word.start >= shot.from - 0.12 && word.start < shot.to);
	return (value, where) => {
		if (typeof value === 'number') return value;
		const match = /^(.+?)(?:#(\d+))?([+-]\d+(?:\.\d+)?)?$/.exec(String(value).trim());
		if (!match) fail(`${where}: "${value}" is not a time.`);
		const [, name, which, shift] = match;
		const by = shift ? Number(shift) : 0;
		if (name === 'end') return shot.to - shot.from + by;
		if (name === 'start') return by;
		const key = spoken(name);
		const hits = inside.filter((word) => word.key === key);
		const hit = hits[(which ? Number(which) : 1) - 1];
		if (!hit) fail(`${where}: the word "${name}"${which ? ` number ${which}` : ''} is not spoken in this shot. Its words are: ${inside.map((word) => word.text).join(' ') || 'none'}.`);
		return Math.max(0, hit.start - shot.from) + by;
	};
};

const MOVE = ['at', 'move', 'for', 'to', 'facing', 'speed', 'target', 'thing', 'hand', 'who', 'seat', 'height', 'rope', 'along', 'high', 'flight', 'on', 'bend'];

const PART_HINT = 'or a part of one after a dot, such as "giant.hand"';

const readTarget = (value, names, things, where, isPart = () => false) => {
	if (value === 'camera') return 'camera';
	if (Array.isArray(value)) return value.length === 3 ? value : fail(`${where}: a spot to look at or point to is [x, height, z].`);
	if (names.includes(value)) return {who: value};
	if (things.includes(value) || isPart(value, where)) return {thing: value};
	return fail(`${where}: "${value}" is not "camera", a figure or a named thing in this shot, ${PART_HINT}. Figures: ${names.join(', ')}. Things: ${things.join(', ') || 'none with a name'}.`);
};

const readMoves = (figure, context) => {
	const {time, names, things, where, ropes, isPart} = context;
	return (figure.moves ?? []).map((entry, i) => {
		const here = `${where} move ${i + 1} (${entry.move})`;
		need(allow(entry, MOVE, here), ['at', 'move'], here);
		const move = {t: time(entry.at, here), move: entry.move, length: entry.for ?? null, to: entry.to, facing: entry.facing, speed: entry.speed, bend: entry.bend, thing: entry.thing, on: entry.on, hand: entry.hand, seat: entry.seat, height: entry.height, rope: entry.rope, along: entry.along, flight: entry.flight, ...(entry.high ? {high: true} : {})};
		if (entry.target === null && entry.move === 'look') move.target = null;   // the head goes back to where the body faces
		else if (entry.target !== undefined) move.target = readTarget(entry.target, names, things, here, isPart);
		if (entry.move === 'float' && !(entry.height >= 0 && entry.height <= 40)) fail(`${here}: give "height", how many metres above the ground, from 0 to 40.`);
		if (entry.move === 'grab' && !ropes.includes(entry.rope)) fail(`${here}: "rope" must be the "name" of a rope listed in this shot file. Ropes: ${ropes.join(', ') || 'none'}.`);
		if (['walk', 'run'].includes(entry.move) && !entry.to) fail(`${here}: give "to": [x, z], the spot to reach.`);
		if (entry.move === 'launched' && !entry.to) fail(`${here}: give "to": [x, z], where they land.`);
		if (entry.move === 'turn' && entry.facing === undefined) fail(`${here}: give "facing" in degrees.`);
		if (['look', 'point'].includes(entry.move) && !move.target && !(entry.move === 'look' && entry.target === null)) fail(`${here}: give "target": "camera", a figure, a named thing or [x, height, z].`);
		if ((['pick_up', 'put_down', 'hand_over', 'drop', 'equip', 'unequip'].includes(entry.move) || (['throw', 'kick'].includes(entry.move) && entry.thing)) && !things.includes(entry.thing)) fail(`${here}: "thing" must be the "name" of a thing listed in this shot file. Named things: ${things.join(', ') || 'none'}.`);
		if (entry.move === 'put_down' && !entry.to) fail(`${here}: give "to": [x, z], where the thing goes.`);
		if (['back_off', 'shove_along', 'stagger'].includes(entry.move) && !entry.to) fail(`${here}: give "to": [x, z], the spot to reach.`);
		if ((entry.move === 'drop' || (entry.move === 'throw' && entry.thing && !entry.who)) && !entry.to) fail(`${here}: give "to": [x, z], where the thing lands.`);
		if (entry.move === 'throw' && entry.who && entry.thing) {
			if (!names.includes(entry.who) || entry.who === figure.who) fail(`${here}: "who" must name the other figure who catches it.`);
			move.partner = entry.who;
			move.to ??= [0, 0];
		}
		if (entry.move === 'drop') move.flight ??= 0.42;
		if (entry.move === 'hand_over') {
			if (!names.includes(entry.who) || entry.who === figure.who) fail(`${here}: "who" must name the other figure who takes it.`);
			move.partner = entry.who;
		}
		return move;
	});
};

const readFaces = (figure, context, words, length, since = 0) => {
	const {time, where} = context;
	const list = figure.faces ?? [[0, 'smile']];
	const out = [];
	const entries = list.map((entry, i) => {
		const here = `${where} face ${i + 1}`;
		if (!Array.isArray(entry) || entry.length < 2) fail(`${here}: write [time, "name"], or [time, "talk", seconds].`);
		return {t: time(entry[0], here), face: entry[1], length: entry[2]};
	});
	entries.sort((a, b) => a.t - b.t);
	entries.forEach((entry, i) => {
		const until = entries[i + 1]?.t ?? length;
		if (entry.face !== 'talk') {
			out.push({t: entry.t, face: entry.face});
			return;
		}
		const stop = Math.min(until, entry.length ? entry.t + entry.length : until);
		const mood = entries.slice(0, i).findLast(({face}) => face !== 'talk')?.face; // the feeling stays in the eyes and brows while the mouth talks
		out.push(...mouthsFor(words, entry.t, stop).map((step) => (mood ? {...step, face: `${step.face}~${mood}`} : step)));
		if (stop < until - 0.01) out.push({t: stop, face: mood ?? 'smile'});
	});
	return withBlinks(out, length, figure.who.length * 0.37, since);
};

const CALM = ['smile', 'flat'];

const withBlinks = (faces, length, offset, since = 0) => {
	const out = [...faces];
	for (let t = 1.1 + offset - since; t < length - 0.3; t += 2.7 + offset) {
		const now = faces.findLast((entry) => entry.t <= t);
		const next = faces.find((entry) => entry.t > t);
		if (!now || !CALM.includes(now.face) || t - now.t < 0.5 || (next && next.t - t < 0.4)) continue;
		out.push({t, face: 'blink'}, {t: t + 0.1, face: now.face});
	}
	return out.sort((a, b) => a.t - b.t);
};

const SHOT = ['place', 'time', 'lamps', 'air', 'figures', 'crowds', 'things', 'builds', 'ropes', 'piles', 'birds', 'effects', 'sounds', 'auto_sounds', 'camera', 'captions', 'about', 'scene', 'scene_from', 'events', 'warp', 'stopped'];
const FIGURE = ['who', 'at', 'lift', 'facing', 'moves', 'faces', 'says', 'still', 'rides', 'seat', 'frozen'];
const BUILD = ['build', 'name', 'at', 'facing', 'height', 'moves', 'faces', 'on', 'says'];
const WORN_ON = ['head', 'body', 'hips', 'hand_left', 'hand_right', 'arm_left', 'arm_right', 'leg_left', 'leg_right', 'forearm_left', 'forearm_right', 'shin_left', 'shin_right', 'foot_left', 'foot_right'];
const BUILD_MOVE = ['at', 'move', 'for', 'to', 'facing', 'speed', 'target', 'height'];
const STANCES = ['stand', 'walk', 'run', 'kneel', 'sit', 'ride', 'doze', 'crouch', 'cower', 'cheer', 'dance', 'lie_down', 'sleep', 'float'];

const readBuildsIn = (list, {time, names, things, where, builds, words, length, shot, isPart, buildNames}) =>
	(list ?? []).map((entry, i) => {
		const here = `${where} build ${i + 1}${entry.build ? ` (${entry.build})` : ''}`;
		need(allow(entry, BUILD, here), ['build', 'at'], here);
		if (!builds[entry.build]) fail(`${here}: there is no build called "${entry.build}". Put it in the Short's folder as builds/${entry.build}.json (shapes) or pieces/${entry.build}.js (code). Builds: ${Object.keys(builds).join(', ') || 'none yet'}.`);
		let on;
		if (entry.on !== undefined) {
			const text = String(entry.on);
			const who = text.slice(0, text.indexOf('.'));
			const part = text.slice(text.indexOf('.') + 1);
			if (!text.includes('.') || who === (entry.name ?? entry.build) || !(names.includes(who) || buildNames.includes(who)) || !isPart(text, here)) fail(`${here}: "on" is another figure or build in this shot and one of its parts, such as "ana.head" or "giant.hand". A figure's parts: ${WORN_ON.join(', ')}.`);
			if (!Array.isArray(entry.at) || entry.at.length !== 3) fail(`${here}: a build that is "on" a part takes "at": [x, y, z], how far from that part in metres, such as [0, 0.3, 0].`);
			on = {who, part};
		}
		if (entry.height !== undefined && !(entry.height > 0.02 && entry.height <= 400)) fail(`${here}: "height" is how tall it stands in metres, from 0.02 to 400.`);
		const name = entry.name ?? entry.build;
		const context = {time, names, things, where: `${here} ${name}`};
		const moves = (entry.moves ?? []).map((move, k) => {
			const at = `${here} move ${k + 1} (${move.move})`;
			need(allow(move, BUILD_MOVE, at), ['at', 'move'], at);
			if (['walk', 'run', 'crawl', 'drive'].includes(move.move) && !move.to) fail(`${at}: give "to": [x, z], the spot to reach.`);
			if (['fly', 'float'].includes(move.move) && move.height === undefined && !move.to) fail(`${at}: give "height" in metres above the ground, "to": [x, z], or both.`);
			if (move.move === 'turn' && move.facing === undefined) fail(`${at}: give "facing" in degrees.`);
			if (move.move === 'look' && move.target === undefined) fail(`${at}: give "target": "camera", a figure, a named thing or [x, height, z].`);
			if (move.to !== undefined && (!Array.isArray(move.to) || move.to.length !== 2)) fail(`${at}: "to" is [x, z] on the ground; give "height" for the air.`);
			const out = {t: time(move.at, at), move: move.move, length: move.for ?? null, to: move.to && [move.to[0], 0, move.to[1]], facing: move.facing, speed: move.speed, height: move.height};
			if (move.target !== undefined) out.target = readTarget(move.target, names, things.filter((thing) => thing !== name), at, isPart);
			return out;
		});
		moves.sort((a, b) => a.t - b.t);
		return {build: entry.build, name, at: spot3(entry.at, here), facing: entry.facing ?? 0, height: entry.height ?? null, moves, faces: readFaces({who: name, faces: entry.faces}, context, words, length), words: words.map(({text, start}) => ({text, start: Math.round(start * 1000) / 1000})), shot: {name: shot, length}, ...(on ? {on} : {})};
	});
const EFFECT = ['effect', 'on', 'hand', 'at', 'from', 'to', 'rise', 'size', 'amount', 'colour', 'text'];
const EVERYWHERE = ['rain', 'snow', 'drain', 'shake', 'speed_lines'];
const BRIEF = {impact: 0.26, puff: 0.9, confetti: 3.5, words: 1.6, lightning: 2, shake: 0.6};

const readEffects = (list, {time, names, things, length, where, isPart}) =>
	(list ?? []).map((entry, i) => {
		const here = `${where} effect ${i + 1} (${entry.effect})`;
		need(allow(entry, EFFECT, here), ['effect'], here);
		if (!EVERYWHERE.includes(entry.effect) && !entry.on && !entry.at) fail(`${here}: give "on": a figure or a named thing, or "at": [x, height, z].`);
		if (entry.on && !names.includes(entry.on) && !things.includes(entry.on) && !isPart(entry.on, here)) fail(`${here}: "${entry.on}" is not a figure, a build or a named thing in this shot, ${PART_HINT}.`);
		if (entry.effect === 'glow_eyes' && !names.includes(entry.on)) fail(`${here}: "on" must name a figure.`);
		if (entry.effect === 'words' && !entry.text) fail(`${here}: give "text", the words to show.`);
		const t0 = time(entry.from ?? 0, here);
		const brief = BRIEF[entry.effect];
		const t1 = entry.to === undefined ? (brief ? t0 + brief : length + 1) : time(entry.to, here) + (entry.to === 'end' ? 1 : 0);
		const on = entry.on && (names.includes(entry.on) ? {who: entry.on} : {thing: entry.on});
		return {effect: entry.effect, t0, t1, ...on, hand: entry.hand, at: entry.at && spot3(entry.at, here), rise: entry.rise ?? 0, size: entry.size ?? 1, amount: entry.amount ?? 1, colour: entry.colour, text: entry.text};
	});

const readSays = (figure, {time, length, where}) =>
	(figure.says ?? []).map((entry, i) => {
		const here = `${where} says ${i + 1}`;
		if (!Array.isArray(entry) || entry.length < 2 || typeof entry[1] !== 'string') fail(`${here}: write [time, "words"], or [time, "words", seconds].`);
		const t0 = time(entry[0], here);
		return {who: figure.who, text: entry[1], t0, t1: Math.min(length + 1, t0 + (entry[2] ?? 0.9 + entry[1].split(/\s+/).length * 0.25))};
	});

const readSounds = (list, {time, where, root}) =>
	(list ?? []).map((entry, i) => {
		const here = `${where} sound ${i + 1} (${entry.sound})`;
		need(allow(entry, ['at', 'sound', 'level'], here), ['at', 'sound'], here);
		const own = /\.(wav|mp3|m4a|ogg|flac)$/i.test(entry.sound);
		if (own && !existsSync(join(root, entry.sound))) fail(`${here}: there is no file ${entry.sound} in the Short's folder.`);
		if (!own && !SOUND_NAMES.includes(entry.sound)) fail(`${here}: there is no sound called that. Choose from ${SOUND_NAMES.join(', ')}, or give a file in the Short's folder such as "sounds/dog.wav".`);
		return {t: time(entry.at, here), sound: entry.sound, level: entry.level ?? 0};
	});

const rainedOn = (place, effects) => {
	if (place.indoors || !effects.some(({effect}) => effect === 'rain')) return place;
	return {...place, ground: place.ground.map((ground) => (['asphalt', 'paving', 'boards', 'brick', 'sand'].includes(ground.surface) ? {...ground, wet: Math.max(ground.wet, 0.5)} : ground))};
};
const ROPE = ['name', 'from', 'hand', 'to', 'to_hand', 'through', 'slack', 'sway', 'thick', 'colour', 'thrown', 'for'];
const PILE = ['thing', 'count', 'at', 'wide', 'scale', 'colours', 'lifts', 'toward', 'seed'];
const BIRDS = ['count', 'from', 'to', 'lift', 'speed', 'gap', 'size', 'colours', 'seed'];
const BOOT_COLOURS = ['#7d8899', '#a8693c', '#4b5568', '#a8432c', '#2f5f8f', '#5c6b3a'];
const BIRD_COLOURS = ['#8d97a8', '#f1ede4', '#a9754a', '#6f7f95'];

const readRopes = (list, {time, names, things, where, isPart}) =>
	(list ?? []).map((entry, i) => {
		const here = `${where} rope ${i + 1}${entry.name ? ` (${entry.name})` : ''}`;
		need(allow(entry, ROPE, here), ['name', 'from', 'to'], here);
		const endOf = (value, hand, field) => {
			if (Array.isArray(value)) return spot3(value, here);
			if (names.includes(value)) return {who: value, hand: hand ?? 'right'};
			if (things.includes(value) || isPart(value, here)) return {thing: value};
			return fail(`${here}: "${field}" is a figure or a named thing in this shot, ${PART_HINT}, or a spot [x, height, z].`);
		};
		const thrown = entry.thrown === undefined ? null : time(entry.thrown, here);
		return {name: entry.name, from: endOf(entry.from, entry.hand, 'from'), to: endOf(entry.to, entry.to_hand, 'to'), through: (entry.through ?? []).map((spot) => spot3(spot, here)), slack: entry.slack ?? 0.08, sway: entry.sway ?? 1, thick: entry.thick ?? 0.045, colour: entry.colour ?? '#d9b377', thrown, flight: entry.for ?? 0.8};
	});

const readPiles = (list, {time, where}) =>
	(list ?? []).map((entry, i) => {
		const here = `${where} pile ${i + 1} (${entry.thing})`;
		need(allow(entry, PILE, here), ['thing', 'at'], here);
		const at = spot3(entry.at, here);
		return {thing: entry.thing, count: entry.count ?? 24, at, wide: entry.wide ?? 0.9, scale: entry.scale ?? 1, colours: entry.colours ?? BOOT_COLOURS, lifts: entry.lifts === undefined ? null : time(entry.lifts, here), toward: entry.toward ?? [at[0] + 3, at[1] + 9, at[2] - 4], seed: entry.seed ?? i + 1};
	});

const readBirds = (list, {where}) =>
	(list ?? []).map((entry, i) => {
		const here = `${where} birds ${i + 1}`;
		need(allow(entry, BIRDS, here), ['count', 'from', 'to'], here);
		if (entry.count > 40) fail(`${here}: 40 birds is the most.`);
		return {count: entry.count, from: entry.from, to: entry.to, lift: entry.lift ?? 0, speed: entry.speed ?? 0.9, gap: entry.gap ?? 0.75, size: entry.size ?? 1.2, colours: entry.colours ?? BIRD_COLOURS, seed: entry.seed ?? i + 1};
	});

const CROWD = ['feet', 'cast', 'count', 'area', 'height', 'rope', 'along', 'lift', 'move', 'moves', 'facing', 'attention', 'faces', 'seed', 'gap'];
const CROWD_FACES = ['smile', 'flat', 'happy', 'thinking', 'smile', 'talk-C', 'giggle'];

const THROWN = 0.46;   // seconds into a throw when it leaves the hand (poses.ts: throw.strikes)
const USED_FOR = {throw: [0.1, 1.2], catch: [0.1, 1.1], drop: [0.1, 0.8], pick_up: [0.2, 1.1], put_down: [0.1, 0.9], hand_over: [0.1, 1], receive: [0.2, 1.2], point: [0.3, 1.1], look: [0.35, 0.9]};

const singular = (key) => key.replace(/'s$/, '').replace(/s$/, '');

const whatMatters = (things, figures, words, cameraOn, length) => {
	const named = things.filter((thing) => thing.name);
	const out = [];
	for (const {name, thing} of named) {
		const called = [name, thing].map((each) => singular(spoken(each)));
		for (const word of words) if (called.includes(singular(word.key))) out.push({thing: name, from: word.start - 0.05, to: word.start + 0.5, why: `the words say "${word.text}"`});
	}
	for (const figure of figures) {
		for (const move of figure.moves) {
			const used = move.thing ?? move.target?.thing;
			const span = USED_FOR[move.move];
			if (used && span) out.push({thing: used, from: move.t + span[0], to: move.t + span[1], why: `${figure.who} uses it`});
			if (move.move !== 'hold_up') continue;
			for (const {name, held} of named) if (held?.who === figure.who && held.hand === (move.hand ?? 'right')) out.push({thing: name, from: move.t + 0.3, to: move.t + (move.length ?? 1.8) - 0.35, why: `${figure.who} holds it up`});
		}
	}
	for (const {who, from, to} of cameraOn) out.push({thing: who, from, to, why: 'the camera is on it'});
	return out.filter(({from, to}) => from < length && to > 0).map((entry) => ({...entry, from: Math.max(0, entry.from), to: Math.min(length, entry.to)}));
};

const SCENE = ['place', 'time', 'lamps', 'air', 'figures', 'things', 'builds', 'crowds', 'ropes', 'effects', 'sounds', 'events', 'about', 'stopped'];
const LONG_AGO = -60;
const STANDS = [...STANCES, 'crouch', 'cower', 'guard', 'arms_crossed', 'hands_on_hips', 'weep', 'lie_down', 'stand', 'fall', 'fall_front', 'cheer', 'dance'];

// One performance for the whole scene, and every shot of it is a window: nobody can jump, change hands or change feeling at a cut.
const shiftScene = (raw, by) => {
	const move = (t) => (typeof t === 'number' ? Math.round((t - by) * 10000) / 10000 || 0.0001 : fail(`A scene file's times are numbers (seconds from the start of the scene), not "${t}".`));
	// somebody who already stands, sits or lies did so long ago; somebody who has somewhere to go has not arrived yet
	const first = (each) => (each.at <= 0 && !each.to && STANDS.includes(each.move) ? LONG_AGO : move(each.at));
	return {
		...raw,
		figures: (raw.figures ?? []).map((figure) => ({...figure, moves: (figure.moves ?? []).map((each) => ({...each, at: first(each)})), faces: (figure.faces ?? [[0, 'smile']]).map(([at, ...rest], i) => [i === 0 && at <= 0 ? LONG_AGO : move(at), ...rest])})),
		builds: (raw.builds ?? []).map((build) => ({...build, ...(build.moves ? {moves: build.moves.map((each) => ({...each, at: move(each.at)}))} : {}), ...(build.faces ? {faces: build.faces.map(([at, ...rest]) => [move(at), ...rest])} : {})})),
		effects: (raw.effects ?? []).map((each) => ({...each, from: move(each.from ?? 0), ...(each.to === undefined || typeof each.to !== 'number' ? {} : {to: move(each.to)})})),
		sounds: (raw.sounds ?? []).map((each) => ({...each, at: move(each.at)})),
		events: (raw.events ?? []).map((each) => ({...each, at: move(each.at)})),
	};
};

const withScene = (raw, path, folder) => {
	if (!raw.scene) return raw;
	const file = resolve(folder, raw.scene);
	const scene = allow(readJson(file), SCENE, file);
	if (typeof raw.scene_from !== 'number') fail(`${path}: give "scene_from", the second of ${raw.scene} this shot opens on.`);
	for (const key of ['figures', 'things', 'builds', 'crowds', 'ropes', 'events']) if (raw[key]) fail(`${path}: "${key}" belongs in ${raw.scene}, so that every shot of the scene shares it.`);
	const shifted = shiftScene(scene, raw.scene_from);
	return {...shifted, ...raw, effects: [...shifted.effects, ...(raw.effects ?? [])], sounds: [...shifted.sounds, ...(raw.sounds ?? [])]};
};

const readShot = (entry, timing, folder, cast, words, autoSounds, buildFiles) => {
	const path = resolve(folder, entry.file);
	const raw = need(withScene(allow(readJson(path), SHOT, path), path, folder), ['place', 'camera'], path);
	const where = `shot "${entry.name}"`;
	const length = timing.to - timing.from;
	const figures = raw.figures ?? [];
	const names = figures.map((figure) => figure.who);
	if (new Set(names).size !== names.length) fail(`${where}: a figure is listed twice. Put all of its moves in one entry.`);
	for (const who of [...names, ...(raw.crowds ?? []).flatMap((crowd) => crowd.cast ?? [])]) if (!cast[who]) fail(`${where}: "${who}" is not in the cast. The cast is ${Object.keys(cast).join(', ')}.`);
	const things = readThings(raw.things, where);
	const buildNames = (raw.builds ?? []).map((entry) => entry.name ?? entry.build);
	const named = [...things.filter((thing) => thing.name).map((thing) => thing.name), ...buildNames];
	if (new Set(named).size !== named.length) fail(`${where}: two things or builds share one "name". Give each build its own "name".`);
	for (const name of buildNames) if (names.includes(name)) fail(`${where}: "${name}" is both a figure and a build. Give the build another "name".`);
	const parts = new Map();
	const isPart = (value, here = where) => {
		if (typeof value !== 'string' || !value.includes('.')) return false;
		const who = value.slice(0, value.indexOf('.'));
		const part = value.slice(value.indexOf('.') + 1);
		if (names.includes(who)) {
			if (!WORN_ON.includes(part)) fail(`${here}: ${who} has no part called "${part}". A figure's parts are ${WORN_ON.join(', ')}.`);
		} else if (buildNames.includes(who)) {
			const file = buildFiles[(raw.builds ?? []).find((each) => (each.name ?? each.build) === who).build];
			if (file && !file.piece && !file.parts.some((each) => each.name === part)) fail(`${here}: ${who} has no part called "${part}". Its parts are ${file.parts.map((each) => each.name).join(', ')}.`);
		} else return false;
		if (!parts.has(value)) parts.set(value, here);
		return true;
	};
	for (const thing of things) if (thing.held && !names.includes(thing.held.who) && !isPart(thing.held.who, `${where} thing "${thing.name}"`)) fail(`${where}: "${thing.name}" is held by "${thing.held.who}", who is not in this shot. "held_by" is a figure, or a part of a figure or a build after a dot, such as "giant.hand".`);
	if (raw.captions !== undefined && !(raw.captions >= 0.5 && raw.captions <= 0.86)) fail(`${where}: "captions" is the height of the caption, from 0.5 (the middle) to 0.86 (low). It is usually 0.69.`);
	const time = clockFor(words, timing);
	for (const thing of things) {
		if (!thing.spins) continue;
		need(allow(thing.spins, ['from', 'speed'], `${where} "spins"`), ['from'], `${where} "spins"`);
		if (!thing.name) fail(`${where}: a ${thing.thing} that spins needs a "name".`);
		thing.spins = {t: time(thing.spins.from, where), speed: thing.spins.speed ?? 1.6};
	}
	const ropes = readRopes(raw.ropes, {time, names, things: named, where, isPart});
	const ropeNames = ropes.map(({name}) => name);
	const built = figures.map((figure) => {
		const here = `${where} ${figure.who}`;
		need(allow(figure, FIGURE, here), figure.rides ? ['who'] : ['who', 'at'], here);
		const context = {time, names, things: named, where: here, ropes: ropeNames, isPart};
		const inside = words.filter((word) => (raw.scene ? word.start >= timing.from - raw.scene_from - 0.1 : word.start >= timing.from - 0.1) && word.start < timing.to).map((word) => ({...word, start: word.start - timing.from}));
		const moves = readMoves(figure, context);
		let rides;
		if (figure.rides) {
			const text = String(figure.rides);
			const build = text.includes('.') ? text.slice(0, text.indexOf('.')) : text;
			const part = text.includes('.') ? text.slice(text.indexOf('.') + 1) : null;
			const onFigure = names.includes(build) && build !== figure.who;
			if (!buildNames.includes(build) && !onFigure) fail(`${here}: "rides" names "${build}", which is not a build or another figure in this shot. Builds: ${buildNames.join(', ') || 'none'}.`);
			if (part) isPart(text, here);
			if (!figure.seat) fail(`${here}: give "seat": [x, y, z], ${onFigure ? `in metres from ${build}'s ${part ?? 'body'}` : `the spot in the build's own file where ${figure.who} sits, such as on top of a seat, a back or a palm`}.`);
			triple(figure.seat, here, 'seat');
			if (moves.some(({move}) => ['walk', 'run'].includes(move))) fail(`${here}: ${figure.who} rides "${build}", so move the build instead of the figure.`);
			if (!moves.some(({move, t}) => t <= 0 && STANCES.includes(move))) moves.unshift({t: 0, move: 'sit', length: null});
			rides = {build, part: part ?? null, seat: figure.seat};
		}
		return {who: figure.who, ...(figure.frozen !== undefined ? {frozen: figure.frozen} : {}), at: figure.at ?? [0, 0], lift: figure.lift ?? 0, facing: figure.facing ?? 0, still: figure.still ?? false, moves, faces: readFaces(figure, context, inside, length, raw.scene_from ?? 0), ...(rides ? {rides} : {})};
	});
	const shotBuilds = readBuildsIn(raw.builds, {time, names, things: named, where, shot: entry.name, builds: buildFiles, words: words.filter((word) => word.start >= timing.from - 0.1 && word.start < timing.to).map((word) => ({...word, start: word.start - timing.from})), length, isPart, buildNames});
	for (const build of shotBuilds) {
		const seen = new Set([build.name]);
		for (let on = build.on; on; on = shotBuilds.find(({name}) => name === on.who)?.on) {
			if (seen.has(on.who)) fail(`${where}: "${build.name}" sits on a part of "${on.who}", which sits on it in turn. One of them stands on its own.`);
			seen.add(on.who);
		}
	}
	for (const figure of built) for (const move of figure.moves) if (['hand_over', 'put_down'].includes(move.move)) move.hand ??= things.find(({name, held}) => name === move.thing && held?.who === figure.who)?.held.hand;
	for (const figure of built) {
		for (const move of figure.moves.filter((each) => each.move === 'hand_over')) built.find((other) => other.who === move.partner).moves.push({t: move.t, move: 'receive', length: move.length, thing: move.thing, partner: figure.who, hand: move.hand === 'left' ? 'right' : 'left'});
	}
	for (const figure of built) {
		for (const move of figure.moves.filter((each) => each.move === 'throw' && each.partner)) built.find((other) => other.who === move.partner).moves.push({t: move.t + THROWN + (move.flight ?? 0.6) - 0.5, move: 'catch', length: null, thing: move.thing, partner: figure.who, hand: move.hand === 'left' ? 'right' : 'left'});
	}
	for (const figure of built) figure.moves.sort((a, b) => a.t - b.t);
	const crowds = (raw.crowds ?? []).map((crowd, i) => {
		const here = `${where} crowd ${i + 1}`;
		need(allow(crowd, CROWD, here), crowd.rope ? ['count'] : ['count', 'area'], here);
		if (crowd.rope && !ropeNames.includes(crowd.rope)) fail(`${here}: "rope" must be the "name" of a rope listed in this shot file. Ropes: ${ropeNames.join(', ') || 'none'}.`);
		const heights = (value, fallback) => (value === undefined ? fallback : [value].flat().length === 2 ? value : [value, value]);
		const height = heights(crowd.height, [1.5, 4]);
		const moves = (crowd.moves ?? []).map((move) => {
			need(allow(move, ['at', 'move', 'share', 'for', 'height', 'spread', 'drift', 'target', 'high'], `${here} moves`), ['at', 'move'], `${here} moves`);
			return {t: time(move.at, here), move: move.move, share: move.share ?? 0.7, length: move.for ?? null, height: heights(move.height, height), spread: move.spread ?? 0.9, drift: move.drift ?? [0, 0], ...(move.target === undefined ? {} : {target: readTarget(move.target, names, named, `${here} moves`, isPart)}), ...(move.high ? {high: true} : {})};
		});
		const faces = (crowd.faces ?? [[0, CROWD_FACES]]).map(([at, face]) => ({t: time(at, here), names: [face].flat()}));
		const facingSpot = typeof crowd.facing === 'string' ? (() => {
			const owner = isPart(crowd.facing, here) ? crowd.facing.slice(0, crowd.facing.indexOf('.')) : crowd.facing;
			const figure = figures.find(({who}) => who === owner);
			const thing = [...things, ...(raw.builds ?? []).map((each) => ({name: each.name ?? each.build, at: spot3(each.at, here)}))].find(({name}) => name === owner);
			if (figure) return figure.at;
			if (thing) return [thing.at[0], thing.at[2]];
			return fail(`${here}: "facing" is degrees, a spot [x, z], or the name of a figure, a thing or a build in this shot.`);
		})() : crowd.facing;
		if (Array.isArray(facingSpot) && (facingSpot.length !== 2 || facingSpot.some((v) => typeof v !== 'number'))) fail(`${here}: "facing" as a spot is [x, z] on the ground. To make them look up at something high, add a move {"at": 0, "move": "look", "target": "giant", "share": 1} or a target [x, height, z].`);
		return {cast: crowd.cast ?? [], count: crowd.count, area: crowd.area, height, rope: crowd.rope ? {name: crowd.rope, along: crowd.along ?? [0.4, 1]} : null, lift: crowd.lift ?? 0, move: crowd.move ?? 'stand', moves, facing: facingSpot ?? 0, attention: crowd.attention ?? (crowd.rope ? 0.95 : 0.6), seed: crowd.seed ?? i + 1, feet: typeof crowd.feet === 'string' ? {kind: crowd.feet} : crowd.feet, gap: crowd.gap ?? 1.5, faces};
	});
	const {camera, watched} = expandCamera(raw.camera, {time, length, names, things: named, where: `${where} camera`, fail, allow, need, isPart});
	const effects = readEffects(raw.effects, {time, names, things: named, length, where, isPart});
	const says = [...figures, ...(raw.builds ?? []).map((build) => ({who: build.name ?? build.build, says: build.says}))].flatMap((figure) => readSays(figure, {time, length, where: `${where} ${figure.who}`}));
	const people = watched.filter(({who}) => names.includes(who));
	const buildsSeen = watched.filter(({who}) => buildNames.includes(who));
	const heard = words.filter((word) => word.start >= timing.from - 0.1 && word.start < timing.to).map((word) => ({...word, start: word.start - timing.from}));
	const matters = whatMatters(things, built, heard, watched.filter(({who}) => !names.includes(who)), length);
	return {shot: {...(raw.warp ? {warp: raw.warp} : {}), ...(raw.stopped !== undefined ? {stopped: raw.stopped} : {}), name: entry.name, from: timing.from, to: timing.to, time: raw.time ?? 'noon', lamps: raw.lamps, air: raw.air, place: rainedOn(readPlace(raw.place, dirname(path)), effects), figures: built, crowds, captions: raw.captions, clock: raw.scene_from ?? 0, scene: raw.scene, events: raw.events?.map(({at, what}) => ({t: at, what})), things, ropes, piles: readPiles(raw.piles, {time, where}), birds: readBirds(raw.birds, {where}), builds: shotBuilds, builds_seen: buildsSeen, parts: [...parts].map(([name, here]) => ({name, where: here})), effects, says, sounds: readSounds(raw.sounds, {time, where, root: folder}).filter((each) => !raw.scene || (each.t ?? each.at ?? 0) >= -0.02), auto_sounds: raw.auto_sounds ?? autoSounds, camera, must_see: people, matters}, unposed: people.filter(({who}) => !built.find((figure) => figure.who === who)?.moves.length).map(({who}) => who)};
};

const SIZES = {draft: {size: [540, 960], fps: 30, fine: false}, full: {size: [1080, 1920], fps: 60, fine: true}, hd: {size: [1080, 1920], fps: 30, fine: false}};

export const resolveShort = (folder, {quality = 'draft', final = false, stills = false} = {}) => {
	const raw = need(allow(readJson(join(folder, 'short.json')), ['name', 'words', 'cast', 'faces', 'shots', 'cut_lead', 'hold_after', 'fps', 'music', 'music_level', 'auto_sounds'], 'short.json'), ['name', 'words', 'cast', 'shots'], 'short.json');
	const spokenWords = need(allow(readJson(join(folder, raw.words)), ['voice_seconds', 'words', 'shown_as', 'coloured', 'measured', 'caption_words', 'caption_size', 'caption_style'], raw.words), ['voice_seconds', 'words'], raw.words);
	const words = spokenWords.words.map(([text, start]) => ({text, start, key: spoken(text)}));
	words.forEach((word, i) => {
		if (i && word.start < words[i - 1].start) fail(`${raw.words}: "${word.text}" starts before the word in front of it.`);
	});
	if (raw.music && raw.music !== 'tune' && !existsSync(join(folder, raw.music))) fail(`short.json: there is no music at ${raw.music}.`);
	const cast = readCast(join(folder, raw.cast));
	const {size, fps: usual, fine} = SIZES[quality] ?? fail(`Quality is draft or full.`);
	const fps = quality === 'full' ? (raw.fps ?? usual) : usual;
	const end = spokenWords.voice_seconds + (raw.hold_after ?? 0.9);
	const lead = raw.cut_lead ?? 0.05;
	const starts = raw.shots.map((entry, i) => {
		need(allow(entry, ['name', 'file', 'starts_on', 'occurrence', 'starts_at', 'shows'], `short.json shot ${i + 1}`), ['name', 'file'], `short.json shot ${i + 1}`);
		if (i === 0) return 0;
		if (entry.starts_at !== undefined) return entry.starts_at;
		if (!entry.starts_on) fail(`short.json shot "${entry.name}": give "starts_on", the word it opens on.`);
		const hits = words.filter((word) => word.key === spoken(entry.starts_on));
		const hit = hits[(entry.occurrence ?? 1) - 1];
		if (!hit) fail(`short.json shot "${entry.name}": the word "${entry.starts_on}"${entry.occurrence ? ` number ${entry.occurrence}` : ''} is not in ${raw.words}.`);
		if (hits.length > 1 && !entry.occurrence) fail(`short.json shot "${entry.name}": "${entry.starts_on}" is said ${hits.length} times. Add "occurrence".`);
		return Math.max(0, hit.start - lead);
	});
	const frames = Math.round(end * fps);
	const onFrame = (t) => Math.round(t * fps) / fps;
	const timings = starts.map((from, i) => ({from: onFrame(from), to: i + 1 < starts.length ? onFrame(starts[i + 1]) : frames / fps}));
	timings.forEach(({from, to}, i) => {
		if (to - from < 0.3) fail(`short.json shot "${raw.shots[i].name}" lasts ${(to - from).toFixed(2)} seconds. Shots run in order and need at least 0.3 seconds.`);
	});
	const buildFiles = readBuilds(folder);
	const read = raw.shots.map((entry, i) => readShot(entry, timings[i], folder, cast, words, raw.auto_sounds ?? true, buildFiles));
	const shown = Object.fromEntries(Object.entries(spokenWords.shown_as ?? {}).map(([key, value]) => [spoken(key), value]));
	const coloured = Object.fromEntries(Object.entries(spokenWords.coloured ?? {}).map(([key, value]) => [spoken(key), value]));
	for (const [key, value] of Object.entries(coloured)) {
		if (!/^#[0-9a-f]{6}$/i.test(value)) fail(`${raw.words}: "coloured" needs a colour like "#ffd84a" for "${key}".`);
		if (!words.some((word) => word.key === key)) fail(`${raw.words}: "coloured" names "${key}", which is not one of the words.`);
	}
	const captions = phrases(words, shown, spokenWords.caption_words).flatMap((phrase) => phrase.map((word) => {
		const i = words.indexOf(word);
		const cinema = spokenWords.caption_style !== 'bold';
		const parts = phrase.map((other) => ({text: cinema ? captionText(other.text, shown) : captionText(other.text, shown).toUpperCase(), colour: coloured[other.key] ?? (other === word ? '#ffd84a' : '#ffffff')}));
		return {text: parts.map(({text}) => text).join(' '), parts, ...(cinema ? {style: 'cinematic'} : {}), ...(spokenWords.caption_size ? {size: spokenWords.caption_size} : {}), start: word.start, end: Math.min(words[i + 1]?.start ?? end, word.start + (words[i + 1] && words[i + 1].start - word.start > 0.9 ? 0.65 : 1.0))};
	}));
	const faces = {...(existsSync(SHARED_FACES) ? readJson(SHARED_FACES) : {}), ...(raw.faces ? readJson(join(folder, raw.faces)) : {})};
	const plan = {name: raw.name, fps, width: size[0], height: size[1], frames, fine, preview: final ? '' : `${raw.name} ${quality} preview`, cast, builds: buildFiles, faces, captions, shots: read.map(({shot}) => shot), sheet: null, voiced: Boolean(spokenWords.measured), music: raw.music ?? 'tune', music_level: raw.music_level ?? 0, measure: true, every_picture: stills};
	const unposed = read.flatMap(({shot, unposed: list}) => list.map((who) => ({shot: shot.name, who})));
	return {plan, unposed};
};

export const resolveBuildsAlone = (folder) => {
	const cast = existsSync(join(folder, 'cast.json')) ? readCast(join(folder, 'cast.json')) : {};
	const faces = {...(existsSync(SHARED_FACES) ? readJson(SHARED_FACES) : {}), ...(existsSync(join(folder, 'faces.json')) ? readJson(join(folder, 'faces.json')) : {})};
	return {plan: {name: 'builds', fps: 30, width: 540, height: 960, frames: 1, fine: false, preview: '', cast, builds: readBuilds(folder), faces, captions: [], shots: [], sheet: null, voiced: false, music: 'tune', music_level: 0, measure: true, every_picture: false}, unposed: []};
};

export const timingTable = (plan) =>
	['| Shot | From | To | Seconds | Place | Figures |', '| --- | ---: | ---: | ---: | --- | --- |', ...plan.shots.map((shot) => `| ${shot.name} | ${shot.from.toFixed(2)} | ${shot.to.toFixed(2)} | ${(shot.to - shot.from).toFixed(2)} | ${shot.place.name}, ${shot.time} | ${shot.figures.map((figure) => figure.who).join(', ')} |`)].join('\n') + '\n';
