const COMMON = ['move', 'on', 'include', 'framing', 'side', 'rise', 'slide', 'fov', 'tilt', 'focus', 'sway', 'blur'];
const KEY = ['at', 'from', 'look', 'on', 'include', 'framing', 'side', 'yaw', 'rise', 'slide', 'fov', 'focus', 'tilt'];

const spanOf = (framing) => ['face', 'chest_up', 'waist_up', 'knees_up', 'whole_body', 'wide', 'far'].indexOf(framing);

const MOVES = {
	push_in: {extra: ['to'], keys: (c, end) => [{t: 0, ...c.base, framing: c.framing ?? 'waist_up'}, {t: end, ...c.base, framing: c.to ?? 'chest_up'}]},
	pull_out: {extra: ['to'], keys: (c, end) => [{t: 0, ...c.base, framing: c.framing ?? 'chest_up'}, {t: end, ...c.base, framing: c.to ?? 'whole_body'}]},
	orbit: {extra: ['to_side'], keys: (c, end) => [{t: 0, ...c.base, side: c.side ?? -25}, {t: end, ...c.base, side: c.to_side ?? 25}]},
	slide: {extra: ['to_slide'], keys: (c, end) => [{t: 0, ...c.base, slide: c.slide ?? -0.35}, {t: end, ...c.base, slide: c.to_slide ?? 0.35}]},
	follow: {extra: ['to_side', 'to'], keys: (c, end) => [{t: 0, ...c.base}, {t: end, ...c.base, side: c.to_side ?? (c.side ?? 0) + 12, framing: c.to ?? c.framing ?? 'whole_body'}]},
	fly_out: {
		extra: ['leave', 'arrive', 'via', 'end'],
		keys: (c, end) => {
			const leave = c.leave ?? Math.min(1.3, end * 0.3);
			const arrive = c.arrive ?? end;
			const via = c.via ? [{t: (leave + arrive) / 2, ...c.via}] : [];
			return [{t: 0, ...c.base}, {t: leave, ...c.base, side: (c.side ?? 0) + 7}, ...via, {t: arrive, ...c.end}];
		},
	},
};

const checkedKey = (raw, {names, things, where, fail, isPart}) => {
	const known = (name, field) => names.includes(name) || things.includes(name) || isPart(name, where) || fail(`${where}: "${field}" is "${name}", which is not a figure, a build or a named thing in this shot, or a part of one after a dot, such as "giant.hand". There are ${[...names, ...things].join(', ') || 'none'}.`);
	const key = raw.include === undefined ? raw : {...raw, include: [raw.include].flat()};
	for (const name of key.include ?? []) known(name, 'include');
	if (typeof key.focus === 'string') known(key.focus, 'focus');
	if (key.on) {
		known(key.on, 'on');
		return key;
	}
	for (const part of ['from', 'look']) if (!Array.isArray(key[part]) || key[part].length !== 3) fail(`${where}: a view without "on" needs "from": [x, height, z] and "look": [x, height, z].`);
	return key;
};

const watchedFrom = (keys, end) => {
	const list = [];
	keys.forEach((key, i) => {
		const who = key.on ?? (typeof key.focus === 'string' ? key.focus : null);
		if (!who) return;
		const next = keys[i + 1];
		const to = !next ? end : (next.on ?? next.focus) === who ? next.t : key.t;
		const last = list[list.length - 1];
		if (last?.who === who && last.to >= key.t) last.to = Math.max(last.to, to);
		else list.push({who, from: key.t, to});
	});
	return list;
};

export const expandCamera = (raw, {time, length, names, things, where, fail, allow, need, isPart = () => false}) => {
	const context = {names, things, where, fail, isPart};
	if (raw.follow !== undefined && !names.includes(raw.follow) && !things.includes(raw.follow) && !isPart(raw.follow, where)) fail(`${where}: "follow" is "${raw.follow}", which is not a figure, a build or a named thing in this shot, or a part of one after a dot. There are ${[...names, ...things].join(', ') || 'none'}.`);
	if (raw.keys) {
		allow(raw, ['keys', 'follow', 'sway', 'blur', 'eyes_of'], where);
		const keys = raw.keys.map((key, i) => {
			const {at, ...rest} = need(allow(key, KEY, `${where} key ${i + 1}`), ['at'], `${where} key ${i + 1}`);
			return checkedKey({t: time(at, where), ...rest}, context);
		});
		keys.sort((a, b) => a.t - b.t);
		if (names.length && !keys.some((key) => key.on || key.focus !== undefined)) fail(`${where}: no key says who the picture is about. Add "focus": "${names[0]}" to the keys, so that figure is kept sharp and checked.`);
		return {camera: {keys, follow: raw.follow, eyes_of: raw.eyes_of, sway: raw.sway ?? 1, blur: raw.blur ?? 1.5}, watched: watchedFrom(keys, length)};
	}
	const spec = MOVES[raw.move];
	if (!spec) return fail(`${where}: give "keys", or a "move" from ${Object.keys(MOVES).join(', ')}.`);
	need(allow(raw, [...COMMON, ...spec.extra], where), ['on'], where);
	if (raw.move === 'fly_out') need(raw, ['end'], where);
	const {move, sway, blur, to, to_side, to_slide, leave, arrive, via, end, ...base} = raw;
	const made = {
		...raw,
		base: {framing: move === 'follow' ? 'whole_body' : 'chest_up', ...base},
		leave: leave === undefined ? undefined : time(leave, where),
		arrive: arrive === undefined ? undefined : time(arrive, where),
		via: via && allow(via, KEY, `${where} via`),
		end: end && allow(end, KEY, `${where} end`),
	};
	const keys = spec.keys(made, length).map((key) => checkedKey(key, context));
	if (move === 'push_in' && spanOf(keys[1].framing) > spanOf(keys[0].framing)) fail(`${where}: push_in goes from a wide framing to a close one. Use pull_out for the other way.`);
	return {camera: {move, keys, follow: move === 'follow' ? raw.on : undefined, sway: sway ?? 1, blur: blur ?? 1}, watched: watchedFrom(keys, length)};
};
