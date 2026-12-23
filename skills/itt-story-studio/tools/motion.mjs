// Motion check: runs the engine's own stage without a browser and measures the movement itself. Seconds, not minutes.
// node motion.mjs <engine> <short folder> [--json out.json] [--break detach|slide|pop|cut|face|frame|shake|close|away|lens]   exit 0 clean, 3 faults
import {createRequire} from 'node:module';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {availableParallelism, tmpdir} from 'node:os';
import {spawn} from 'node:child_process';

export const LIMITS = {pop: 0.085, slide: 0.12, grip: 0.05, seam: 0.06, frozen: 0.7, join: 0.16, sunk: 0.09, whirl: 15, shake: 3, inside: 0.06};

export const blank = () => new Proxy(function () {}, {get: (_, key) => (key === 'coordinateSystem' ? 2000 : key === Symbol.toPrimitive ? () => 1 : key === 'then' ? undefined : key === Symbol.iterator ? function* () {} : key === 'length' || key === 'width' ? 1 : blank()), apply: () => blank(), construct: () => blank(), set: () => true});
const canvas = () => {
	const pen = new Proxy({}, {get: (kept, key) => kept[key] ?? (key === 'canvas' ? canvas() : key === 'measureText' ? (text) => ({width: String(text).length * 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2}) : key === 'getImageData' || key === 'createImageData' ? (...a) => ({data: new Uint8ClampedArray(4 * (a[2] ?? a[0]) * (a[3] ?? a[1])), width: a[2] ?? a[0], height: a[3] ?? a[1]}) : () => blank()), set: (kept, key, value) => ((kept[key] = value), true)});
	return {width: 1, height: 1, style: {}, getContext: () => pen, addEventListener() {}, toDataURL: () => ''};
};

export const loadStage = async (engine) => {
	globalThis.document ??= {createElement: canvas, createElementNS: canvas};
	globalThis.window ??= globalThis;
	const {build} = createRequire(join(engine, 'render/package.json'))('esbuild');
	const folder = mkdtempSync(join(tmpdir(), 'motion-'));
	const out = join(folder, 'stage.mjs');
	await build({stdin: {contents: `export {buildStage} from './stage'; export {turnAt, walkAt, holderOf, placeThing, footsteps} from './moves'; export {forearmsInside} from './overlap'; export * as three from 'three';`, resolveDir: join(engine, 'render/src'), loader: 'ts'}, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', external: ['react', 'remotion'], plugins: [{name: 'unpainted', setup: ({onLoad}) => onLoad({filter: /surfaces\.ts$/}, ({path}) => ({contents: readFileSync(path, 'utf8').replace('const noise = fbm(seed, 5, 5);', 'return;'), loader: 'ts'}))}]});
	const loaded = await import(pathToFileURL(out).href);
	rmSync(folder, {recursive: true});
	return loaded;
};

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const JOINTS = ['head', 'handL', 'handR', 'footL', 'footR', 'hips'];

const pointsOf = (three, {figure}) => {
	const sole = (leg, bend, x) => bend.point(new three.Vector3(x, -2, 0.1)).applyMatrix4(leg.matrixWorld);
	const at = {head: new three.Vector3(0, 0.6, 0).applyMatrix4(figure.head.matrixWorld), handL: figure.handL.getWorldPosition(new three.Vector3()), handR: figure.handR.getWorldPosition(new three.Vector3()), footL: sole(figure.legL, figure.bends.legL, -0.5), footR: sole(figure.legR, figure.bends.legR, 0.5), hips: figure.hips.getWorldPosition(new three.Vector3())};
	return Object.fromEntries(Object.entries(at).map(([name, p]) => [name, p.toArray()]));
};

export const auditPlan = async (engine, plan, {broken = null, only = null, rate = 120} = {}) => {
	const {buildStage, three, footsteps, walkAt, forearmsInside} = await loadStage(engine);
	const faults = [];
	const shots = [];
	let last = null;
	for (const shot of plan.shots) {
		if (only && !only.includes(shot.name)) { last = null; continue; }   // only true neighbours are compared across a cut
		const bare = {...shot, place: {...shot.place, backdrop: [], scatter: []}};   // only the movement matters here
		const stage = buildStage(blank(), plan, bare, plan.width, plan.height);
		const {world} = stage;
		for (const {figure} of world.actors.values()) for (const bender of Object.values(figure.bends)) bender.quiet = true;
		const long = shot.to - shot.from;
		const say = (kind, t, text, size) => faults.push({kind, shot: shot.name, t: Math.round(t * 100) / 100, size: Math.round(size * 1000) / 1000, text: `${shot.name} ${t.toFixed(2)}s: ${text}`});
		const worst = new Map();
		const keep = (kind, key, t, text, size) => {
			const id = `${kind}|${key}`;
			if (!worst.has(id) || worst.get(id).size < size) worst.set(id, {kind, t, text, size});
		};
		const tracks = new Map([...world.actors.keys()].map((who) => [who, []]));
		const steps = Math.floor(long * rate);
		const wrists = new Map();   // how each forearm turns: where a hand is tells nothing about a sleeve that spins
		const inside = new Map();
		for (let i = 0; i < steps; i++) {
			const t = i / rate;
			stage.pose(t);
			for (const [who, actor] of world.actors) {
				const at = pointsOf(three, actor);
				if (broken === 'pop' && t > long / 2) at.handR[1] += 0.3;
				if (broken === 'slide') at.footL[0] += 0.6 * t, at.footR[0] += 0.6 * t;
				tracks.get(who).push({t, at, floor: actor.plan.lift});
				if (i % 4 === 0) for (const side of ['L', 'R']) {   // 30 times a second, as it is seen
					const now = actor.figure[`hand${side}`].getWorldQuaternion(new three.Quaternion());
					if (broken === 'shake' && side === 'R') now.multiply(new three.Quaternion().setFromAxisAngle(new three.Vector3(1, 0, 0), i % 8 ? 0.12 : -0.12));
					const key = who + side;
					const was = wrists.get(key) ?? {q: now, spin: new three.Vector3(), flips: []};
					const turn = now.clone().multiply(was.q.clone().invert());
					if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
					const angle = 2 * Math.acos(Math.min(1, turn.w));
					const spin = new three.Vector3(turn.x, turn.y, turn.z).normalize().multiplyScalar(angle * 30);
					const strikes = actor.gestures.some(({t: from, spec, length}) => (spec.strikes || spec.takesRope || spec.hits) && t >= from && t <= from + length) || actor.stances.some(({t: from, spec}) => (spec.low || spec.hits) && t >= from && t < from + 0.7);
					if (spin.length() > LIMITS.whirl && !strikes) keep('whirl', key, t, `${who}'s ${side === 'L' ? 'left' : 'right'} arm spins at ${Math.round((spin.length() * 180) / Math.PI)} degrees a second`, spin.length());
					const flips = was.flips.filter((at) => t - at < 0.5);
					if (spin.length() > 1.5 && was.spin.length() > 1.5 && spin.dot(was.spin) < -0.5 * spin.length() * was.spin.length()) flips.push(t);
					if (flips.length > LIMITS.shake) keep('shake', key, t, `${who}'s ${side === 'L' ? 'left' : 'right'} arm shakes (${flips.length} turns back in half a second)`, flips.length);
					wrists.set(key, {q: now, spin, flips});
				}
				if (i % 12 === 0) {
					const deep = forearmsInside(actor.figure).filter(({metres}) => metres > LIMITS.inside).sort((a, b) => b.metres - a.metres)[0];
					const since = deep ? (inside.get(who) ?? t) : null;
					inside.set(who, since);
					if (deep && t - since > 0.3) keep('inside', who, since, `${who}'s ${deep.side} forearm is ${Math.round(deep.metres * 100)} cm inside the body`, deep.metres);
				}
			}
			for (const grip of stage.grips(t)) {
				if (broken === 'detach') grip.metres += 0.3 * t;
				if (grip.metres > LIMITS.grip) keep('grip', `${grip.who}${grip.thing}`, t, `${grip.thing} is ${(grip.metres * 100).toFixed(0)} cm out of ${grip.who}'s ${grip.hand} hand`, grip.metres);
			}
			for (const {name, spot, moving} of stage.thingSpots(t)) {
				const track = tracks.get(`thing ${name}`) ?? tracks.set(`thing ${name}`, []).get(`thing ${name}`);
				track.push({t, at: {it: spot}, moving});
			}
		}
		for (const [who, track] of tracks) {
			const slid = {footL: null, footR: null};   // where each foot came down
			let still = 0;
			for (let i = 1; i < track.length; i++) {
				const [a, b] = [track[i - 1], track[i]];
				let most = 0;
				for (const [joint, p] of Object.entries(b.at)) {
					const d = gap(p, a.at[joint]);
					most = Math.max(most, d);
					const before = i > 1 ? gap(a.at[joint], track[i - 2].at[joint]) : d;
					// a limb that strikes, or a body that is struck, is meant to move in an instant
					const actor = world.actors.get(who);
					const violent = actor && [...actor.gestures, ...actor.stances].some(({t: from, spec}) => (spec.strikes || spec.hits || spec.low) && b.t >= from && b.t < from + 0.7);
					if (!violent && d * (rate / 120) > LIMITS.pop && d > before * 1.8) keep('pop', who + joint, b.t, `${who} ${joint} jumps ${(d * 100).toFixed(0)} cm in one instant`, d);
					if (joint === 'footL' || joint === 'footR') {
						const down = p[1] - b.floor < 0.022 && a.at[joint][1] - b.floor < 0.022;
						if (!down) slid[joint] = null;
						else slid[joint] ??= a.at[joint];
						const far = down ? Math.hypot(p[0] - slid[joint][0], p[2] - slid[joint][2]) : 0;
						if (far > LIMITS.slide) keep('slide', who, b.t, `${who} slides ${(far * 100).toFixed(0)} cm on a planted foot`, far);
						if (b.floor - p[1] > LIMITS.sunk) keep('sunk', who, b.t, `${who} ${joint} is ${((b.floor - p[1]) * 100).toFixed(0)} cm in the ground`, b.floor - p[1]);
					}
				}
				if (!who.startsWith('thing ')) {
					still = most * rate < 0.004 ? still + 1 / rate : 0;
					if (still > LIMITS.frozen) keep('frozen', who, b.t, `${who} is frozen for ${still.toFixed(1)} s`, still);
				}
			}
		}
		// Across a cut inside one scene, everybody carries on from where they were.
		const first = Object.fromEntries([...tracks].map(([who, track]) => [who, track[0]?.at]));
		if (last && shot.scene && last.scene === shot.scene) {
			for (const [who, at] of Object.entries(first)) {
				const was = last.at[who];
				if (!was || !at) continue;
				for (const joint of Object.keys(at)) {
					const d = gap(at[joint], was.at[joint]) + (broken === 'cut' ? 0.4 : 0);
					if (d > LIMITS.seam) keep('seam', who, 0, `${who} ${joint} is ${(d * 100).toFixed(0)} cm from where the last shot left it`, d);
				}
			}
		}
		stage.pose(long);   // the very instant of the cut: the next shot must start with exactly this picture of everybody
		last = {scene: shot.scene, at: Object.fromEntries([...[...world.actors].map(([who, actor]) => [who, {at: pointsOf(three, actor)}]), ...stage.thingSpots(long).map(({name, spot}) => [`thing ${name}`, {at: {it: spot}}])])};
		// A face changes when something happens: a word, an act, or an event named by the story.
		for (const figure of shot.figures) {
			let mood = null;
			const faces = broken === 'face' ? [...figure.faces, {t: long * 0.61, face: 'crying'}].sort((a, b) => a.t - b.t) : figure.faces;
			for (const {t, face, why} of faces) {
				const now = face.startsWith('blink') ? mood : face.startsWith('talk') ? (face.split('~')[1] ?? mood) : face;
				if (now !== mood && mood !== null && shot.events && t > 0.02 && t < long && !shot.events.some((event) => t >= event.t - 0.15 && t <= event.t + 0.8)) keep('face', figure.who, t, `${figure.who} turns from ${mood} to ${now} with no event behind it`, 1);
				mood = now;
			}
		}
		// Somebody may run past the lens; nobody may stand there. Looked at ten times a second.
		for (const {who, from, to} of shot.must_see ?? []) {
			if (broken === 'block' && shot.camera.eyes_of) world.actors.get(shot.camera.eyes_of).figure.root.visible = true;
			let since = null;
			for (let t = Math.max(0, from); t <= Math.min(long, to); t += 0.1) {
				stage.pose(t);
				const other = stage.crossedBy(who, t);
				if (!other) { since = null; continue; }
				since ??= t;
				if (t - since > 0.35) keep('block', who, since, `${other} stands between the lens and ${who}'s face for ${(t - since).toFixed(1)} s`, t - since);
			}
		}
		// The engine's own rules for faces and bodies, before anything is drawn. Ten times a second. Sleeves may touch while two hold one thing. Who walks into the picture may show a back a little longer.
		const turned = new Map();
		for (let t = 0; t < long; t += 0.1) {
			stage.pose(t);
			for (const {who, front} of stage.measure(t, false)) {
				const seen = (shot.must_see ?? []).some((each) => each.who === who && t >= each.from && t <= each.to);
				if (!seen || (broken === 'away' ? -1 : front) >= 0.25) turned.delete(who);
				else if (!turned.has(who)) turned.set(who, t);
				else if (t - turned.get(who) > (broken !== 'away' && walkAt(world.actors.get(who), t).place.distanceTo(walkAt(world.actors.get(who), turned.get(who)).place) > 0.6 ? 2.5 : 1.2)) keep('away', who, turned.get(who), `the face of ${who} is turned away for ${(t - turned.get(who)).toFixed(1)} s while the camera is on them`, t - turned.get(who));
				const {figure} = world.actors.get(who), eye = stage.camera.position, head = figure.head.getWorldPosition(new three.Vector3());
				const near = Math.hypot(eye.x - head.x, eye.z - head.z) * (broken === 'lens' ? 0.1 : 1);
				if (figure.root.visible && near < 0.75 && eye.y < head.y + 1) keep('lens', who, t, `${who} walks into the lens (${near.toFixed(2)} m)`, 1 - near);
			}
			for (const {who, other, parts, metres} of stage.measureCrossings()) if (other && metres > ([who, other].some((each) => world.actors.get(each).plan.moves.some((m) => (m.move === 'hand_over' || m.move === 'receive') && t > m.t - 0.4 && t < m.t + 1.8)) ? 0.2 : 0.1)) keep('through', `${who} ${other}`, t, `${who} and ${other} go ${Math.round(metres * 100)} cm through each other (${parts})`, metres);
		}
		// Whoever the camera is on must be in the picture.
		let nearest = 0;
		for (const {who, from, to} of shot.must_see ?? []) {
			for (const t of [from + 0.1, (from + to) / 2, to - 0.1]) {
				if (t < 0 || t > long) continue;
				stage.pose(t);
				const [x0, y0, x1, y1] = stage.boxOf(who, 'skull').map((v, i) => v + (broken === 'frame' && i % 2 === 0 ? plan.width : 0));
				nearest = Math.max(nearest, ((y1 - y0) * (broken === 'close' ? 6 : 1)) / plan.height);
				const inside = (Math.max(0, Math.min(plan.width, x1) - Math.max(0, x0)) * Math.max(0, Math.min(plan.height, y1) - Math.max(0, y0))) / Math.max(1, (x1 - x0) * (y1 - y0));
				if (inside < 0.6) keep('frame', who, t, `${who} is ${Math.round((1 - inside) * 100)}% out of the picture while the camera is on them`, 1 - inside);
			}
		}
		for (const each of worst.values()) say(each.kind, each.t, each.text, each.size);
		// What can be heard: every step and touch, with where it is on the screen (-1 left, 1 right) and how far off.
		const heard = (t, spot) => {
			stage.pose(t);
			const at = new three.Vector3(spot[0], 0.4, spot[2]), away = at.distanceTo(stage.camera.position);
			return {pan: Math.round(Math.max(-1, Math.min(1, at.clone().project(stage.camera).x)) * 100) / 100, away: Math.round(away * 10) / 10};
		};
		const sounds = [...stage.report().contacts.filter(({t}) => t >= 0 && t < long).map((each) => ({...each, ...heard(each.t, each.spot)})),
			...[...stage.world.actors].flatMap(([who, actor]) => footsteps(actor, long).map((t) => ({t, kind: 'step', who, ...heard(t, walkAt(actor, t).place.toArray())})))];
		const people = Object.fromEntries([...stage.world.actors].map(([who, actor]) => [who, heard(long / 2, walkAt(actor, long / 2).place.toArray()).pan]));
		// Who has somewhere to go, and how far the camera sees them get.
		const went = {};
		for (const [who, actor] of stage.world.actors) {
			if (!actor.plan.moves.some((m) => ['walk', 'run', 'back_off'].includes(m.move) && m.to)) continue;
			let [far, before] = [0, null];
			for (let t = 0; t < long; t += 0.1) {
				stage.pose(t);
				const [x0, y0, x1, y1] = stage.boxOf(who, 'skull');
				const at = walkAt(actor, t).place.clone();
				if (before && x1 > 0 && x0 < plan.width && y1 > 0 && y0 < plan.height) far += at.distanceTo(before);
				before = at;
			}
			went[who] = far;
		}
		shots.push({went, scene: shot.scene, name: shot.name, head: nearest, from: shot.from, to: shot.to, people, sounds, contacts: stage.report().contacts, tracks: Object.fromEntries([...tracks].map(([who, track]) => [who, track.filter((_, i) => i % (rate / 30) === 0).map(({at}) => at)]))});
	}
	return {faults, shots};
};

// Said to walk or run, but in all the shots of its scene the camera never sees it get anywhere.
export const nowhere = (shots) => {
	const far = new Map();
	for (const {scene, name, went = {}} of shots) for (const [who, metres] of Object.entries(went)) {
		const key = `${scene}|${who}`;
		const was = far.get(key) ?? {who, shot: name, metres: 0};
		far.set(key, {...was, metres: was.metres + metres});
	}
	return [...far.values()].filter(({metres}) => metres < 0.5).map(({who, shot, metres}) => ({kind: 'stands', shot, t: 0, size: 1, text: `${shot}: ${who} is told to walk or run, but the camera sees only ${Math.round(metres * 100)} cm of it`}));
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	if (process.argv.includes('--selftest')) {
		const two = (a, b) => [{scene: 's', name: '01', went: {kai: a}}, {scene: 's', name: '02', went: {kai: b}}];
		if (nowhere(two(0, 0)).length !== 1 || nowhere(two(0, 2)).length) process.exit(1);
		console.log('selftest ok'); process.exit(0);
	}
	const [engine, folder, ...rest] = process.argv.slice(2);
	const option = (name) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : null);
	const {resolveShort} = await import(pathToFileURL(join(resolve(engine), 'render/resolve.mjs')).href);
	const {plan} = resolveShort(resolve(folder), {});
	const began = Date.now();
	const only = option('--only')?.split(',');
	const names = plan.shots.map(({name}) => name).filter((name) => !only || only.includes(name));
	const hands = Math.min(4, availableParallelism(), Math.ceil(names.length / 2));
	let [faults, shots] = [[], []];
	if (rest.includes('--part') || hands < 2) ({faults, shots} = await auditPlan(resolve(engine), plan, {broken: option('--break'), only}));
	else {
		// Neighbours stay together (the check across a cut needs both), so each part takes one shot more than its own.
		const each = Math.ceil(names.length / hands);
		const folder = mkdtempSync(join(tmpdir(), 'motion-'));
		await Promise.all(Array.from({length: hands}, (_, i) => new Promise((done, failed) => {
			const mine = names.slice(Math.max(0, i * each - 1), (i + 1) * each);
			if (!mine.length) return done();
			const child = spawn(process.execPath, [fileURLToPath(import.meta.url), engine, resolve(process.argv[3]), '--part', '--only', mine.join(','), '--json', join(folder, `${i}.json`), ...(option('--break') ? ['--break', option('--break')] : [])], {stdio: ['ignore', 'ignore', 'inherit']});
			child.on('exit', (code) => (code === 0 || code === 3 ? done() : failed(new Error(`motion: a part ended with ${code}`))));
		})));
		for (let i = 0; i < hands; i++) {
			const own = new Set(names.slice(i * each, (i + 1) * each));
			if (!own.size) continue;
			const part = JSON.parse(readFileSync(join(folder, `${i}.json`), 'utf8'));
			faults.push(...part.faults.filter(({shot}) => own.has(shot)));
			shots.push(...part.shots.filter(({name}) => own.has(name)));
		}
		rmSync(folder, {recursive: true});
	}
	const heads = shots.filter(({head}) => head > 0.4).map(({name}) => name);
	if (heads.length > Math.max(3, shots.length * 0.4)) faults.push({kind: 'close', shot: heads[3], t: 0, size: heads.length, text: `${heads.length} of ${shots.length} pictures are nothing but a head (${heads.join(', ')}): four in ten at most, step back`});
	if (option('--json')) writeFileSync(option('--json'), JSON.stringify({faults, shots}));
	for (const fault of nowhere(shots)) faults.push(fault);
	for (const {kind, text} of faults) console.log(`${kind.toUpperCase().padEnd(7)}${text}`);
	console.log(`motion: ${faults.length} faults in ${shots.length} shots, ${((Date.now() - began) / 1000).toFixed(1)} s`);
	// --block: only what a viewer sees as broken stops the film
	const broken = new Set(['stands', 'through', 'inside', 'lens', 'frame', 'away', 'pop']);
	process.exit((rest.includes('--block') ? faults.filter(({kind}) => broken.has(kind)) : faults).length ? 3 : 0);
}
