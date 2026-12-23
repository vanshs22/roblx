import {readPace} from './pace.mjs';

export const LIMITS = {
	headTall: [1.04, 1.36],
	headWide: [0.56, 0.7],
	contrast: [0.185, 0.3],
	nightContrast: [0.15, 0.3],
	contrastSlack: 0.008,
	colour: [0.36, 0.8],
	strongColour: 0.7,
	light: 0.72,
	whiteTimes: ['noon', 'morning', 'golden'],
	sharp: 0.2,
	stillMetres: 0.012,
	stillSeconds: 1,
	cameraMoving: 0.85,
	reachMetres: 0.06,
	captionMargin: 0.02,
	hiddenShare: 0.34,
	emptySeconds: 0.1,
	headShare: 0.6,
	thingShare: 0.92,
	thingCutSeconds: 0.25,
	heldCut: [0.08, 0.75],
	heldCutSeconds: 1,
	headCut: [0.15, 0.8],
	headCutSeconds: 0.8,
	armsOutSeconds: 0.3,
	crossedMetres: 0.05,
	signWide: 0.24,
	bubbleWordSeconds: 0.2,
	headOutSeconds: 0.2,
	facing: 0.25,
	awaySeconds: 1.2,
	tipped: 0.4,
	tippedSeconds: 0.3,
	underChin: 0.22,   // the human chin is rounded, a little more of it shows from below
	underChinHead: 0.1,
	underChinSeconds: 0.2,
	closeHead: 0.17,
	behindArms: 0.4,
	behindArmsSeconds: 0.25,
	wordsCovered: 0.1,
	wordsCoveredSeconds: 0.2,
	fewestHeads: 3,
	blockSeconds: 0.25,
	sliverSeconds: 0.5,
	faceCovered: 0.05,
	faceCoveredSeconds: 0.1,
	faceWide: 0.085,
	wordsBehind: 0.1,
	wordsBehindSeconds: 0.35,
	sunkMetres: 0.03,
	sunkSeconds: 0.2,
	blockedSeconds: 0.2,
	smallFace: 0.025,
	smallFaceSeconds: 0.3,
	subjectShare: 0.05,
};

const mean = (list) => list.reduce((sum, v) => sum + v, 0) / Math.max(1, list.length);
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const within = (value, [low, high]) => value >= low && value <= high;
const seconds = (frames, fps) => `${(frames[0] / fps).toFixed(2)} to ${(frames[frames.length - 1] / fps).toFixed(2)} s`;

const frozenSpans = (frames, who, fps) => {
	const need = Math.round(LIMITS.stillSeconds * fps);
	const track = frames.map(({frame, figures}) => ({frame, joints: figures.find((figure) => figure.who === who)?.joints})).filter(({joints}) => joints);
	const spans = [];
	for (let i = 0; i + need < track.length; i += Math.round(fps / 4)) {
		const part = track.slice(i, i + need + 1);
		if (part[part.length - 1].frame - part[0].frame !== need) continue;
		const moved = Math.max(...part.flatMap(({joints}) => joints.map((joint, k) => apart(joint, part[0].joints[k]))));
		if (moved < LIMITS.stillMetres) spans.push(part[0].frame, part[part.length - 1].frame);
	}
	return spans;
};

const bodies = (entry) =>
	entry.bodies.flatMap(({who, tall, wide}) => [
		...(within(tall, LIMITS.headTall) ? [] : [`${who}: the head is ${tall.toFixed(2)} times as tall as wide; it should be ${LIMITS.headTall.join(' to ')}.`]),
		...(within(wide, LIMITS.headWide) ? [] : [`${who}: the head is ${wide.toFixed(2)} of the body's width; it should be ${LIMITS.headWide.join(' to ')}.`]),
	]);

const reaches = (entry) => entry.reaches.filter(({metres}) => metres > LIMITS.reachMetres).map(({who, move, thing, t, metres}) => `${who}: on ${move} at ${t.toFixed(2)} s the hand stops ${Math.round(metres * 100)} cm from ${thing || 'its mark'}. Move the figure closer.`);

const longest = (list) => {
	let best = [];
	let run = [];
	for (const frame of list) {
		run = run.length && frame === run[run.length - 1] + 1 ? [...run, frame] : [frame];
		if (run.length > best.length) best = run;
	}
	return best;
};

const share = ([x0, y0, x1, y1], width, height) => (Math.max(0, Math.min(x1, width) - Math.max(x0, 0)) * Math.max(0, Math.min(y1, height) - Math.max(y0, 0))) / Math.max(1, (x1 - x0) * (y1 - y0));

const keyAt = (shot, frame, fps) => {
	const s = frame / fps - shot.from;
	const index = shot.camera.keys.reduce((found, key, i) => (key.t <= s + 1e-6 ? i : found), 0);
	return `camera key ${index + 1}`;
};

const subjectAt = (shot, frame, fps) => {
	const s = frame / fps - shot.from;
	const key = shot.camera.keys.reduce((found, each) => (each.t <= s + 1e-6 ? each : found), shot.camera.keys[0]);
	return key.on ?? (typeof key.focus === 'string' ? key.focus : null);
};

const showsFacelessSubject = (plan, shot, {frame, builds = []}) => {
	const name = subjectAt(shot, frame, plan.fps);
	const build = name && builds.find((each) => each.name === name || name.startsWith(`${each.name}.`));
	if (!build || build.face) return false;
	const [x0, y0, x1, y1] = build.box;
	const seen = Math.max(0, Math.min(x1, plan.width) - Math.max(x0, 0)) * Math.max(0, Math.min(y1, plan.height) - Math.max(y0, 0));
	return build.inside >= LIMITS.headShare || seen >= plan.width * plan.height * LIMITS.subjectShare;
};

const viewFaults = (plan, shot, frames, moving) => {
	const faults = [];
	const looked = frames.filter(({blocked}) => blocked !== null && blocked !== undefined);
	const blocked = looked.filter(({blocked}) => blocked);
	const step = looked.length > 1 ? Math.max(1, looked[1].frame - looked[0].frame) : 1;
	const runs = [];
	for (const log of blocked) {
		const last = runs[runs.length - 1];
		if (last && log.frame - last[last.length - 1].frame <= step && last[0].blocked === log.blocked) last.push(log);
		else runs.push([log]);
	}
	for (const run of runs) {
		const span = (run[run.length - 1].frame - run[0].frame + step) / plan.fps;
		if (moving && span < LIMITS.blockedSeconds) continue;
		faults.push(`${shot.name} ${keyAt(shot, run[0].frame, plan.fps)}: the camera is inside or behind ${run[0].blocked}, ${seconds([run[0].frame, run[run.length - 1].frame], plan.fps)}, so it shows that instead of what it is on. Move this key's "from", or change its "side" or "framing", or leave that out of the place.`);
	}
	for (const {who, from, to} of shot.builds_seen ?? []) {
		const small = frames.filter(({frame}) => frame / plan.fps >= shot.from + from - 0.001 && frame / plan.fps <= shot.from + to + 0.001).filter(({builds}) => {
			const face = (builds ?? []).find((each) => each.name === who)?.face;
			return face && face.head[2] > 0 && face.front > LIMITS.facing && face.head[3] - face.head[1] < plan.height * LIMITS.smallFace;
		});
		const run = longest(small.map(({frame}) => frame));
		if (run.length && (!moving || run.length > plan.fps * LIMITS.smallFaceSeconds)) {
			const face = small.find(({frame}) => frame === run[0]).builds.find((each) => each.name === who).face;
			faults.push(`${shot.name} ${keyAt(shot, run[0], plan.fps)}: the face of ${who} is only ${Math.round(face.head[3] - face.head[1])} pixels high, ${seconds(run, plan.fps)}, too small to read. Come closer with "framing": "chest_up" or "face", or a narrower "fov".`);
		}
	}
	return faults;
};

const thingFaults = (plan, shot, frames, moving) => {
	const faults = [];
	const shown = (log, who) => {
		const head = log.figures.find((figure) => figure.who === who)?.head;
		return Boolean(head) && head[2] > 0 && share(head, plan.width, plan.height) >= LIMITS.headShare;
	};
	const track = (name) => frames.map((log) => {
		const thing = log.things.find((each) => each.name === name);
		return {frame: log.frame, t: log.frame / plan.fps - shot.from, ...thing, holderShown: shown(log, thing.holder)};
	});
	for (const {thing, from, to, why} of shot.matters) {
		const cut = longest(track(thing).filter(({t, inside}) => t >= from && t <= to && inside < LIMITS.thingShare).map(({frame}) => frame));
		if (cut.length > (moving ? plan.fps * LIMITS.thingCutSeconds : 0)) faults.push(`${shot.name}: "${thing}" is not whole in the picture while ${why}, ${seconds(cut, plan.fps)}. Add "include": "${thing}" to the camera there, or come less close.`);
	}
	for (const {name, text} of shot.things) {
		if (!name) continue;
		const own = track(name);
		if (!moving) {
			const cut = own.filter(({inside}) => text && inside > 0.02 && inside < LIMITS.thingShare);
			if (cut.length) faults.push(`${shot.name}: "${name}" is cut by the edge of the picture at ${(cut[0].frame / plan.fps).toFixed(2)} s. Add "include": "${name}" to the camera.`);
			continue;
		}
		const half = longest(own.filter(({holderShown, inside}) => holderShown && within(inside, LIMITS.heldCut)).map(({frame}) => frame));
		if (half.length > plan.fps * LIMITS.heldCutSeconds) faults.push(`${shot.name}: "${name}" is cut in half by the edge of the picture, ${seconds(half, plan.fps)}. Add "include": "${name}" to the camera.`);
		if (!text) continue;
		const readable = own.filter(({inside, front, box}) => inside >= LIMITS.thingShare && front > 0.4 && box[2] - box[0] >= plan.width * LIMITS.signWide).length / plan.fps;
		const enough = 0.3 + text.split(/\s+/).length * 0.22;
		if (readable < enough) faults.push(`${shot.name}: the words on "${name}" can be read for only ${readable.toFixed(1)} s; they need ${enough.toFixed(1)} s. Turn it to the camera, make it larger, or hold the camera on it.`);
	}
	return faults;
};

const speechFaults = (plan, shot, frames, moving) =>
	shot.says.flatMap(({who, text, t0, t1}) => {
		const seen = frames.flatMap((log) => log.bubbles.filter((bubble) => bubble.text === text && bubble.who === who).map((bubble) => ({frame: log.frame, ...bubble})));
		const faults = [];
		const quote = `${shot.name}: the speech "${text}"`;
		const inside = frames.filter(({frame}) => frame / plan.fps - shot.from >= t0 && frame / plan.fps - shot.from < t1);
		if (!inside.length) return faults;
		const enough = 0.4 + text.split(/\s+/).length * LIMITS.bubbleWordSeconds;
		if (moving && seen.length < plan.fps * enough) faults.push(`${quote} shows for ${(seen.length / plan.fps).toFixed(1)} s; it needs ${enough.toFixed(1)} s.`);
		const asSpeaker = (build) => build && {head: build.face?.head ?? build.box, hidden: build.face?.hidden ?? null};
		const speaker = inside.map(({frame, figures, builds}) => ({frame, ...(figures.find((figure) => figure.who === who) ?? asSpeaker((builds ?? []).find((build) => build.name === who)))}));
		const unseen = speaker.filter(({head}) => head[2] < 0 || share(head, plan.width, plan.height) < LIMITS.headShare);
		const behind = speaker.filter(({hidden}) => hidden);
		if (unseen.length > inside.length / 2 || behind.length > 1 || (!moving && behind.length)) faults.push(`${quote} comes from ${who}, who ${behind.length ? `is behind ${behind[0].hidden}` : 'is not in the picture'}. Show the one who speaks.`);
		const covers = seen.filter(({covers: face}) => face);
		if (covers.length > (moving ? plan.fps * 0.2 : 0)) faults.push(`${quote} covers the face of ${covers[0].covers}. Leave more room above ${who}, with a wider framing or a higher "look".`);
		if (seen.some(({squeezed}) => squeezed)) faults.push(`${quote} is too wide. Use shorter words.`);
		return faults;
	});

const bodyFaults = (plan, shot, frames, moving) => {
	const faults = [];
	for (const {who} of shot.figures) {
		const half = longest(frames.filter(({figures}) => {
			const head = figures.find((figure) => figure.who === who)?.head;
			return head && head[2] > 0 && within(share(head, plan.width, plan.height), LIMITS.headCut);
		}).map(({frame}) => frame));
		if (half.length > (moving ? plan.fps * LIMITS.headCutSeconds : 0)) faults.push(`${shot.name}: the edge of the picture cuts the head of ${who} in half, ${seconds(half, plan.fps)}. Add "include" with ${who} to the camera, or move ${who} out of the picture.`);
		const out = longest(frames.filter(({figures}) => figures.find((figure) => figure.who === who)?.armsOut).map(({frame}) => frame));
		if (out.length > (moving ? plan.fps * LIMITS.armsOutSeconds : 0)) faults.push(`${shot.name}: ${who} holds the arms out with no move asking for it, ${seconds(out, plan.fps)}.`);
	}
	const worst = new Map();
	for (const {frame, crossings} of frames) {
		for (const crossing of crossings) {
			const key = `${crossing.who} ${crossing.other}`;
			if (crossing.metres > LIMITS.crossedMetres && crossing.metres > (worst.get(key)?.metres ?? 0)) worst.set(key, {...crossing, frame});
		}
	}
	for (const {who, other, parts, metres, frame} of worst.values()) {
		const when = `at ${(frame / plan.fps).toFixed(2)} s`;
		const deep = `${Math.round(metres * 100)} cm`;
		faults.push(other ? `${shot.name}: ${when} ${who} and ${other} go ${deep} through each other (${parts}). Move them apart.` : `${shot.name}: ${when} the ${parts} of ${who} go ${deep} into each other. Use the other "hand", or another move there.`);
	}
	return faults;
};

const holdsForThrow = (shot, who, hand, t) =>
	(shot.ropes ?? []).some(({from, thrown}) => from?.who === who && from.hand === hand && thrown !== null && thrown >= t) || (shot.things ?? []).some(({held}) => held?.who === who && held.hand === hand);

const emptyThrows = (shot) =>
	shot.figures.flatMap(({who, moves}) =>
		moves
			.filter(({move}) => move === 'throw')
			.filter(({t, hand}) => !holdsForThrow(shot, who, hand ?? 'right', t))
			.map(({t, hand}) => `${shot.name}: ${who} throws with an empty ${hand ?? 'right'} hand at ${t.toFixed(2)} s. Give that hand a thing with "held", or a rope that starts there with "thrown" after the throw begins.`),
	);

const BOWING = ['pick_up', 'put_down', 'doze', 'lie_down', 'sleep', 'cower', 'crouch', 'nod'];

const poseFaults = (plan, shot, frames, moving) =>
	shot.figures.flatMap(({who, moves}) => {
		const faults = [];
		const own = frames.map(({frame, figures}) => ({frame, t: frame / plan.fps - shot.from, ...figures.find((figure) => figure.who === who)}));
		const bowing = (t) => moves.some((move) => BOWING.includes(move.move) && t > move.t && t < move.t + (move.length ?? 1.3));
		const down = longest(own.filter(({t, head, front, tipped}) => tipped > LIMITS.tipped && front > LIMITS.facing && (head[2] - head[0]) / plan.width > LIMITS.closeHead && !bowing(t)).map(({frame}) => frame));
		if (down.length > (moving ? plan.fps * LIMITS.tippedSeconds : 0)) faults.push(`${shot.name}: the head of ${who} tips so far down that the face is hard to read, ${seconds(down, plan.fps)}. Let ${who} look at something higher, or put the camera lower.`);
		const lies = moves.some(({move}) => ['lie_down', 'sleep'].includes(move));
		const band = longest(own.filter(({head, front, underChin}) => !lies && front > LIMITS.facing && underChin > LIMITS.underChin && (head[2] - head[0]) / plan.width > LIMITS.underChinHead).map(({frame}) => frame));
		if (band.length > (moving ? plan.fps * LIMITS.underChinSeconds : 0)) faults.push(`${shot.name}: under the face of ${who} we see the dark underside of the head, like a hole where the mouth is, ${seconds(band, plan.fps)}. Let ${who} look at something lower, or put the camera higher.`);
		const hidden = longest(own.filter(({behindArms}) => behindArms > LIMITS.behindArms).map(({frame}) => frame));
		if (hidden.length > (moving ? plan.fps * LIMITS.behindArmsSeconds : 0)) faults.push(`${shot.name}: the arm of ${who} covers the body in the hand-over, ${seconds(hidden, plan.fps)}. Use the hand on the far side from the camera: hold the thing in the other "hand" from the start, or film from the other side.`);
		return faults;
	});

const overlap = (a, b) => (Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))) / Math.max(1, (b[2] - b[0]) * (b[3] - b[1]));

const captionFaults = (plan, shot, frames, moving, captions) => {
	const saidAt = (t) => plan.captions.find(({start, end}) => t >= start && t < end)?.text;
	const captionAt = (frame) => {
		const caption = captions.get(`${saidAt((frame + 0.01) / plan.fps)} ${shot.name}`);
		return caption && [caption.left, caption.top, plan.width - caption.right, caption.bottom];
	};
	const overFaces = shot.figures.flatMap(({who}) => {
		const crossed = longest(frames.filter(({frame, figures}) => {
			const own = figures.find((figure) => figure.who === who);
			const caption = captionAt(frame);
			return caption && own.front > LIMITS.facing && own.head[2] - own.head[0] > plan.width * LIMITS.faceWide && overlap(caption, own.head) > LIMITS.faceCovered;
		}).map(({frame}) => frame));
		return crossed.length > (moving ? plan.fps * LIMITS.faceCoveredSeconds : 0) ? [`${shot.name}: the caption crosses the face of ${who}, ${seconds(crossed, plan.fps)}. Give the shot another "captions" height, such as 0.8, or aim the camera lower so the face stays higher in the picture.`] : [];
	});
	const overWords = shot.things.filter(({name, text}) => name && text).flatMap(({name}) => {
		const covered = longest(frames.filter(({frame, things}) => {
			const words = things.find((thing) => thing.name === name)?.words;
			const caption = captionAt(frame);
			return words && caption && overlap(caption, words) > LIMITS.wordsCovered;
		}).map(({frame}) => frame));
		return covered.length > (moving ? plan.fps * LIMITS.wordsCoveredSeconds : 0) ? [`${shot.name}: the caption covers the words on "${name}", ${seconds(covered, plan.fps)}. Give the shot another "captions" height, such as 0.8, or move the camera.`] : [];
	});
	const behindPeople = shot.things.filter(({name, text}) => name && text).flatMap(({name}) => {
		const looked = frames.map(({frame, things}) => ({frame, ...things.find((thing) => thing.name === name)})).filter(({behind}) => behind !== null && behind !== undefined);
		const places = looked.flatMap(({behind, inside}, i) => (behind > LIMITS.wordsBehind && inside > LIMITS.headShare ? [i] : []));
		const run = longest(places);
		const lasts = run.length ? (looked[run[run.length - 1]].frame - looked[run[0]].frame) / plan.fps : 0;
		return run.length && (!moving || lasts >= LIMITS.wordsBehindSeconds) ? [`${shot.name}: somebody stands or reaches in front of the words on "${name}", ${seconds([looked[run[0]].frame, looked[run[run.length - 1]].frame], plan.fps)}. Move them aside, or raise the words.`] : [];
	});
	return [...overFaces, ...overWords, ...behindPeople];
};

const crowdFaults = (plan, shot, frames, moving) => {
	const people = shot.crowds.reduce((sum, {count}) => sum + count, 0);
	if (people < 6) return [];
	const faults = [];
	const most = Math.max(...frames.map(({crowd}) => crowd?.shown ?? 0));
	if (most < LIMITS.fewestHeads) faults.push(`${shot.name}: of the crowd of ${people} only ${most} ${most === 1 ? 'head is' : 'heads are'} ever in the picture. Put the camera higher and further behind the crowd, or film the crowd from the front.`);
	const cut = longest(frames.filter(({crowd}) => crowd?.blocks).map(({frame}) => frame));
	if (cut.length > (moving ? plan.fps * LIMITS.blockSeconds : 0)) faults.push(`${shot.name}: somebody in the crowd shows only as a cut-off block at the edge, ${seconds(cut, plan.fps)}. Move the crowd's "area" away from the camera.`);
	const ids = new Set(frames.flatMap(({crowd}) => crowd?.slivers ?? []));
	const worst = [...ids].map((id) => longest(frames.filter(({crowd}) => crowd?.slivers?.includes(id)).map(({frame}) => frame))).reduce((most, run) => (run.length > most.length ? run : most), []);
	if (worst.length > (moving ? plan.fps * LIMITS.sliverSeconds : 0)) faults.push(`${shot.name}: a sliver of somebody in the crowd shows at the edge, ${seconds(worst, plan.fps)}. Make the crowd's "area" narrower, or let the camera stand still at the edges.`);
	return faults;
};

const buildFaults = (plan, shot, frames, moving) => {
	const faults = [];
	const at = (frame) => (frame / plan.fps).toFixed(2);
	const riders = new Map((shot.figures ?? []).filter(({rides}) => rides).map(({who, rides}) => [who, rides.build]));
	for (const {name} of shot.builds ?? []) {
		const own = frames.map((log) => ({frame: log.frame, ...(log.builds ?? []).find((each) => each.name === name)})).filter(({box}) => box);
		if (!own.length) continue;
		const tall = own[0].tall ?? 1;
		const sunk = longest(own.filter(({sunk: deep, inside}) => inside > 0.05 && deep > Math.max(LIMITS.sunkMetres, tall * 0.02)).map(({frame}) => frame));
		if (sunk.length > (moving ? plan.fps * LIMITS.sunkSeconds : 0)) faults.push(`${shot.name}: the body of ${name} goes ${Math.round(Math.max(...own.map(({sunk: deep}) => deep)) * 100)} cm into the ground, ${seconds(sunk, plan.fps)}. Its legs or wheels must be its lowest parts: make them longer, or move the other parts up in its build file.`);
		const worst = new Map();
		for (const {frame, crossings = []} of own) {
			for (const crossing of crossings) {
				const key = `${crossing.other} ${crossing.parts}`;
				if (crossing.metres > (worst.get(key)?.metres ?? 0)) worst.set(key, {...crossing, frame});
			}
		}
		for (const {other, parts, metres, frame} of worst.values()) {
			const deep = `${Math.round(metres * 100)} cm`;
			if (!other && metres > Math.max(LIMITS.crossedMetres, tall * 0.03)) faults.push(`${shot.name}: at ${at(frame)} s parts of ${name} pass ${deep} into each other (${parts}). Move them further apart in its build file, or make them thinner.`);
			if (other && metres > LIMITS.crossedMetres) faults.push(riders.get(other) === name ? `${shot.name}: at ${at(frame)} s ${parts} goes ${deep} too deep. Raise the "seat" of ${other}, or move it to where ${name} is open.` : `${shot.name}: at ${at(frame)} s ${other} and ${name} go ${deep} through each other (${parts}). Move them apart.`);
		}
		const half = longest(own.filter(({face}) => face && face.front > LIMITS.facing && face.head[2] > 0 && within(share(face.head, plan.width, plan.height), LIMITS.headCut)).map(({frame}) => frame));
		if (half.length > (moving ? plan.fps * LIMITS.headCutSeconds : 0)) faults.push(`${shot.name}: the edge of the picture cuts the face of ${name} in half, ${seconds(half, plan.fps)}. Add "include": "${name}" to the camera, or move ${name}.`);
	}
	for (const {who, from, to} of shot.builds_seen ?? []) {
		const watched = frames.filter(({frame}) => frame / plan.fps >= shot.from + from - 0.001 && frame / plan.fps <= shot.from + to + 0.001).map((log) => ({frame: log.frame, ...(log.builds ?? []).find((each) => each.name === who)}));
		const faced = watched.filter(({face}) => face);
		if (!faced.length) continue;
		const out = longest(faced.filter(({face: {head}}) => head[0] < -2 || head[1] < -2 || head[2] > plan.width + 2 || head[3] > plan.height + 2).map(({frame}) => frame));
		if (out.length > (moving ? plan.fps * LIMITS.headOutSeconds : 0)) faults.push(`${shot.name}: the face of ${who} leaves the picture, ${seconds(out, plan.fps)}.`);
		const away = longest(faced.filter(({face}) => face.front < LIMITS.facing).map(({frame}) => frame));
		if (moving && away.length > plan.fps * LIMITS.awaySeconds) faults.push(`${shot.name}: the face of ${who} is turned away, ${seconds(away, plan.fps)}. Turn it with "facing", let it "look" at the camera, or move the camera's "side".`);
		const looks = faced.filter(({face}) => typeof face.hidden === 'string');
		const hidden = looks.filter(({face}) => face.hidden);
		if (hidden.length && hidden.length / looks.length > LIMITS.hiddenShare) faults.push(`${shot.name}: the face of ${who} is behind ${hidden[0].face.hidden}, first at ${at(hidden[0].frame)} s.`);
	}
	return faults;
};

export const writeReport = (plan, unposed, logs, mixed) => {
	const faults = [...(mixed?.faults ?? [])];
	const notes = [];
	const moving = plan.frames > 1 && logs.filter((log) => log.frame !== undefined).length > plan.fps;
	const pace = readPace(plan);
	const shotAtHeight = (at) => plan.shots.filter((shot) => (shot.captions ?? 0.69) === at);
	const captions = new Map(logs.filter((log) => log.caption).flatMap((log) => shotAtHeight(log.at).map((shot) => [`${log.caption} ${shot.name}`, log])));
	faults.push(...pace.faults);
	notes.push(pace.note);
	for (const {shot, who} of unposed) faults.push(`${shot}: the camera stops on ${who}, who has no move. Give ${who} something to do.`);
	for (const shot of plan.shots) {
		const about = logs.find((log) => log.shot === shot.name && log.bodies);
		if (about) faults.push(...[...bodies(about), ...reaches(about), ...about.mouths].map((line) => `${shot.name}: ${line}`));
		faults.push(...emptyThrows(shot));
		const seen = new Map();
		for (const log of logs) if (log.shot === shot.name && log.frame !== undefined) seen.set(log.frame, log);
		const frames = [...seen.values()].sort((a, b) => a.frame - b.frame);
		if (!frames.length) continue;
		const pictures = frames.filter(({picture}) => picture).map(({picture}) => picture);
		const [contrast, colour, light, dark] = ['contrast', 'colour', 'light', 'dark'].map((key) => mean(pictures.map((picture) => picture[key])));
		notes.push(`${shot.name}: contrast ${contrast.toFixed(3)}, colour ${colour.toFixed(2)}, darkest ${dark.toFixed(2)}, lightest ${light.toFixed(2)}`);
		const range = shot.time === 'night' ? LIMITS.nightContrast : LIMITS.contrast;
		const subjects = pictures.map(({subject}) => subject).filter((value) => typeof value === 'number');
		const subject = subjects.length ? mean(subjects) : null;
		const flatOnPurpose = contrast < range[0] && subject !== null && subject >= range[0];
		if (flatOnPurpose) notes.push(`${shot.name}: the whole picture is flat (contrast ${contrast.toFixed(3)}), as open sea, sky or snow are, but what we look at stands out (contrast ${subject.toFixed(3)} around it), so it is not a fault`);
		if (!flatOnPurpose && !within(contrast, [range[0] - (moving ? LIMITS.contrastSlack : 0), range[1]])) faults.push(`${shot.name}: contrast is ${contrast.toFixed(3)}; it should be ${range.join(' to ')}. ${contrast < range[0] ? 'Put something darker or lighter behind the figures, or change the time of day.' : 'Too much of the picture is black or white.'}`);
		const drained = shot.effects.some(({effect}) => effect === 'drain');
		if (!drained && !within(colour, LIMITS.colour)) faults.push(`${shot.name}: colour is ${colour.toFixed(3)}; it should be ${LIMITS.colour.join(' to ')}. ${colour < LIMITS.colour[0] ? 'Use stronger colours on the clothes and the things.' : 'Too much of the picture is one full colour. Give the clothes of the one we are close to a softer colour, or choose "noon" or "overcast".'}`);
		if (!drained && within(colour, LIMITS.colour) && colour > LIMITS.strongColour) notes.push(`${shot.name}: the colours are very strong. Look whether one garment or wall shouts`);
		if (light < LIMITS.light && LIMITS.whiteTimes.includes(shot.time)) faults.push(`${shot.name}: the lightest parts only reach ${light.toFixed(2)}; white looks grey. It should be at least ${LIMITS.light}.`);
		const inPicture = ({head}) => head[2] > 0 && share(head, plan.width, plan.height) >= LIMITS.headShare;
		const somebody = ({figures, things, builds = []}) => figures.some(inPicture) || things.some(({inside}) => inside >= LIMITS.headShare) || builds.some(({face}) => face && inPicture(face));
		const empty = shot.figures.length ? longest(frames.filter((log) => !somebody(log) && !showsFacelessSubject(plan, shot, log)).map(({frame}) => frame)) : [];
		if (empty.length > (moving ? plan.fps * LIMITS.emptySeconds : 0)) faults.push(`${shot.name}: no face and nothing that matters is in the picture, ${seconds(empty, plan.fps)}. Cut instead of swinging, or put the two closer together.`);
		faults.push(...thingFaults(plan, shot, frames, moving), ...bodyFaults(plan, shot, frames, moving), ...speechFaults(plan, shot, frames, moving), ...poseFaults(plan, shot, frames, moving), ...captionFaults(plan, shot, frames, moving, captions), ...crowdFaults(plan, shot, frames, moving), ...buildFaults(plan, shot, frames, moving), ...viewFaults(plan, shot, frames, moving));
		const buildFace = ({builds = []}) => builds.some(({face}) => face && face.front > LIMITS.facing && inPicture(face));
		const faceless = shot.figures.length ? longest(frames.filter((log) => log.figures.some(inPicture) && !log.figures.some((figure) => inPicture(figure) && figure.front > LIMITS.facing) && !buildFace(log) && !showsFacelessSubject(plan, shot, log)).map(({frame}) => frame)) : [];
		if (moving && faceless.length > plan.fps * LIMITS.awaySeconds) faults.push(`${shot.name}: no face can be seen, ${seconds(faceless, plan.fps)}. Turn a figure toward the camera.`);
		for (const {who, from, to} of shot.must_see) {
			const watched = frames.filter(({frame}) => frame / plan.fps >= shot.from + from - 0.001 && frame / plan.fps <= shot.from + to + 0.001);
			const own = watched.map(({frame, figures, sharp}) => ({frame, at: figures.findIndex((figure) => figure.who === who), figures, sharp})).map(({frame, at, figures, sharp}) => ({frame, ...figures[at], sharpness: sharp?.[at] ?? null}));
			const out = longest(own.filter(({head}) => head[0] < -2 || head[1] < -2 || head[2] > plan.width + 2 || head[3] > plan.height + 2).map(({frame}) => frame));
			if (out.length > (moving ? plan.fps * LIMITS.headOutSeconds : 0)) faults.push(`${shot.name}: the head of ${who} leaves the picture, ${seconds(out, plan.fps)}.`);
			const away = longest(own.filter(({front}) => front < LIMITS.facing).map(({frame}) => frame));
			if (moving && away.length > plan.fps * LIMITS.awaySeconds) faults.push(`${shot.name}: the face of ${who} is turned away, ${seconds(away, plan.fps)}. Change "facing" or the camera's "side".`);
			const looks = own.filter(({hidden, front}) => hidden || front > 0.2).filter(({frame}) => (frame - frames[0].frame) % (Math.round(plan.fps / 6) * 3) === 0);
			const hidden = looks.filter((look) => look.hidden);
			if (hidden.length && hidden.length / looks.length > LIMITS.hiddenShare) faults.push(`${shot.name}: the face of ${who} is behind ${hidden[0].hidden}, first at ${(hidden[0].frame / plan.fps).toFixed(2)} s.`);
			const soft = own.filter(({sharpness}) => sharpness !== null);
			if (soft.length) {
				const middle = soft.map(({sharpness}) => sharpness).sort((a, b) => a - b)[Math.floor(soft.length / 2)];
				notes.push(`${shot.name}: face of ${who} sharpness ${middle.toFixed(2)}`);
				if (middle < LIMITS.sharp) faults.push(`${shot.name}: the face of ${who} is soft (${middle.toFixed(2)}, needs ${LIMITS.sharp}). Set the camera's "focus" to ${who}.`);
			}
		}
		if (!moving) continue;
		for (const {who, still} of shot.figures) {
			if (still) {
				notes.push(`${shot.name}: ${who} is marked "still" and was not checked for movement`);
				continue;
			}
			const spans = frozenSpans(frames, who, plan.fps);
			if (spans.length) faults.push(`${shot.name}: ${who} stands frozen, ${seconds(spans, plan.fps)}.`);
		}
		const steps = frames.slice(1).filter((log, i) => log.frame === frames[i].frame + 1);
		const live = steps.filter((log) => {
			const before = seen.get(log.frame - 1).camera;
			return log.camera.some((v, k) => Math.abs(v - before[k]) > 0.0002);
		});
		if (steps.length && live.length / steps.length < LIMITS.cameraMoving) faults.push(`${shot.name}: the camera moves on only ${Math.round((live.length / steps.length) * 100)}% of the frames.`);
	}
	for (const {caption, left, right, small} of new Map(logs.filter((log) => log.caption).map((log) => [log.caption, log])).values()) {
		if (Math.min(left, right) < plan.width * LIMITS.captionMargin) faults.push(`The caption "${caption}" runs out of the picture.`);
		if (small) faults.push(`The caption "${caption}" had to shrink a lot. Split it or show a shorter word with "shown_as".`);
	}
	const checked = moving ? 'pace, body sizes, hands that reach, nothing thrown from an empty hand, somebody in the picture, faces in the picture, sharp, not hidden and not turned away, things that matter whole in the picture, arms at rest, body parts through each other, speech that can be read and covers no face, heads that do not hang or fall back, builds with two mouths, hand-overs that are clear, crowds that show, builds that sink into the ground, parts of builds and riders through each other, faces of builds turned away, hidden, cut or too small, the camera inside or behind something, contrast and colour, captions that fit and cross no words and no face, words with nobody in front of them, nobody frozen, the camera moving, every sound and every word can be heard' : 'pace, body sizes, hands that reach, nothing thrown from an empty hand, somebody in the picture, faces in the picture, sharp and not hidden, things that matter whole in the picture, arms at rest, body parts through each other, faces of builds too small, the camera inside or behind something, contrast and colour, captions (not checked on stills: sound, faces turned away, nobody frozen, the camera moving)';
	const text = [`Checked: ${checked}.`, '', faults.length ? 'Faults:' : 'No faults found.', ...faults.map((line) => `- ${line}`), '', 'Measured:', ...notes.map((line) => `- ${line}`), '', 'A person still has to watch: what the story says, poses that look wrong, things passing through each other, and cuts that jump.'].join('\n');
	return {text: `${text}\n`, faults};
};
