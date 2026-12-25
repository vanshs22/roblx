import {Group, InstancedMesh, type Mesh, type Object3D} from 'three';
import {buildFigure, type Figure} from './body';
import {type Actor, castActor, poseActor, walkAt, type World} from './moves';
import {seeded} from './pen';
import type {CastEntry, CrowdPlan, FigurePlan, MovePlan} from './plan';
import {townsfolk} from './townsfolk';
import {lookOf} from './wardrobe';

type Spot = {x: number; z: number; r: number};
type Troupe = {figure: Figure; actors: Actor[]; copies: {from: Object3D; to: InstancedMesh}[]};
type Member = {at: [number, number]; facing: number; moves: MovePlan[]};
export type Standing = {x: number; y: number; z: number};
export type CutOff = (path: (t: number) => Standing) => boolean;
type Place = {spot: [number, number]; flights: MovePlan[]};

const MOST_LOOKS = 18;
const HABITS = ['talk', 'look', 'shift', 'laugh', 'look', 'nod', 'point', 'talk', 'wave', 'shrug'];
const LASTING = ['cheer', 'dance', 'sit', 'kneel', 'doze', 'crouch', 'cower', 'lie_down'];

const meshesOf = (figure: Figure) => {
	const list: Mesh[] = [];
	figure.root.traverse((object) => {
		if ((object as Mesh).isMesh) list.push(object as Mesh);
	});
	return list;
};

const flightsOf = (plan: CrowdPlan, [x, z]: [number, number], roll: () => number): MovePlan[] => {
	const high = ([low, top]: [number, number]) => low + roll() * (top - low);
	const flight = (t: number, height: number, length: number | null, [dx, dz]: [number, number]): MovePlan => ({t, move: 'float', height, length, to: [x + dx * (0.6 + roll() * 0.8), z + dz * (0.6 + roll() * 0.8)]});
	const first = plan.move === 'float' ? [flight(-1, high(plan.height), null, [0, 0])] : [];
	return [...first, ...plan.moves.filter(({move}) => move === 'float').map((move) => flight(move.t + roll() * move.spread, high(move.height), move.length, move.drift))];
};

const pathOf = (plan: CrowdPlan, {spot, flights}: Place) => {
	const actor = castActor({who: 'path', at: spot, lift: plan.lift, facing: 0, faces: [], still: true, moves: flights}, null as never, 1, 1);
	return (t: number): Standing => walkAt(actor, t).place;
};

const spotsIn = (plan: CrowdPlan, avoid: Spot[], cut: CutOff, roll: () => number): Place[] => {
	const [x0, z0, x1, z1] = plan.area;
	const spots: Place[] = [];
	for (let z = z0; z <= z1 && spots.length < plan.count * 3; z += plan.gap) {
		for (let x = x0; x <= x1; x += plan.gap) {
			const px = x + (roll() - 0.5) * plan.gap * 0.5;
			const pz = z + (roll() - 0.5) * plan.gap * 0.5;
			if (plan.move !== 'float' && avoid.some((spot) => Math.hypot(spot.x - px, spot.z - pz) < spot.r)) continue;
			const place: Place = {spot: [px, pz], flights: flightsOf(plan, [px, pz], roll)};
			if (!cut(pathOf(plan, place))) spots.push(place);
		}
	}
	for (let i = spots.length - 1; i > 0; i--) {
		const j = Math.floor(roll() * (i + 1));
		[spots[i], spots[j]] = [spots[j], spots[i]];
	}
	return spots.slice(0, plan.count);
};

const toward = (from: [number, number], to: [number, number]) => (Math.atan2(to[0] - from[0], to[1] - from[1]) * 180) / Math.PI;

const onRope = (plan: CrowdPlan, world: World): Place[] => {
	const {name, along} = plan.rope!;
	return Array.from({length: plan.count}, (_, i) => {
		const share = along[0] + ((along[1] - along[0]) * i) / Math.max(1, plan.count - 1);
		const side = i % 2 ? 1 : -1;
		const point = world.ropes.get(name)!.pointAt(share, 0);
		const spot: [number, number] = [point.x + side * 0.75, point.z + (((i * 0.618) % 1) - 0.5) * 0.7];
		const hand = side === 1 ? 'right' : 'left';
		const grabs = plan.moves.filter(({move}) => move === 'grab').map((move) => ({t: move.t + ((i * 0.618) % 1) * move.spread, move: 'grab', length: null, rope: name, along: share, hand}) as MovePlan);
		const held: MovePlan = {t: -1, move: 'grab', length: null, rope: name, along: share, hand};
		return {spot, flights: [{t: -1, move: 'float', height: point.y - 0.9 - plan.lift, length: null}, ...(grabs.length ? grabs : [held])]};
	});
};

const everydayMoves = (plan: CrowdPlan, length: number, roll: () => number): MovePlan[] => {
	const moves: MovePlan[] = [];
	for (let t = roll() * 3 - 1.5; t < length; t += 2.2 + roll() * 3) {
		const asked = plan.move !== 'stand' && !LASTING.includes(plan.move) && roll() < 0.8;
		const move = asked ? plan.move : HABITS[Math.floor(roll() * HABITS.length)];
		const aimed = move === 'look' || move === 'point';
		moves.push({t, move, length: move === 'look' ? null : 1.4 + roll(), hand: roll() < 0.5 ? 'left' : 'right', target: aimed ? [(roll() - 0.5) * 8, 1 + roll() * 1.5, 8] : undefined});
	}
	return moves;
};

const IN_THE_AIR = ['float', 'grab'];
const CALM_IN_THE_AIR = ['look', 'wave', 'laugh', 'shake_head'];

const movesOf = (plan: CrowdPlan, length: number, roll: () => number): MovePlan[] => {
	const lasts = LASTING.includes(plan.move) && roll() < 0.8;
	const moves: MovePlan[] = lasts ? [{t: -roll() * 0.4, move: plan.move, length: null}] : everydayMoves(plan, length, roll);
	for (const react of plan.moves) if (!IN_THE_AIR.includes(react.move) && roll() < react.share) moves.push({t: react.t + roll() * 0.35, move: react.move, length: react.length, ...(react.target ? {target: react.target} : {}), ...(react.high ? {high: true} : {})});
	return moves.sort((a, b) => a.t - b.t);
};

const nearestTo = (spot: [number, number], spots: [number, number][]) => {
	const gap = (other: [number, number]) => Math.hypot(other[0] - spot[0], other[1] - spot[1]);
	return spots.filter((other) => other !== spot).sort((a, b) => gap(a) - gap(b))[0];
};

const membersOf = (plan: CrowdPlan, places: Place[], length: number, roll: () => number): Member[] => {
	const spots = places.map(({spot}) => spot);
	return places.map(({spot, flights}) => {
		const main = Array.isArray(plan.facing) ? toward(spot, plan.facing) : plan.facing;
		const neighbour = nearestTo(spot, spots);
		const mood = roll();
		const chats = neighbour && mood < plan.attention + (1 - plan.attention) * 0.6;
		const elsewhere = chats ? toward(spot, neighbour) : main + (roll() - 0.5) * 200;
		const facing = mood < plan.attention ? main + (roll() - 0.5) * 44 : elsewhere;
		const leaves = flights[0]?.t ?? Infinity;
		const others = movesOf(plan, length, roll).filter(({t, move}) => t < leaves - 0.3 || (CALM_IN_THE_AIR.includes(move) && !plan.rope));
		return {at: spot, facing, moves: [...others, ...flights].sort((a, b) => a.t - b.t)};
	});
};

const spreadLooks = (members: Member[], guests: number, looks: number) => {
	const worn: number[] = [];
	const used = new Array(looks).fill(0);
	members.forEach(({at}, i) => {
		if (i < guests) {
			worn.push(i);
			return;
		}
		const gapTo = (look: number) => Math.min(Infinity, ...worn.flatMap((other, k) => (other === look ? Math.hypot(members[k].at[0] - at[0], members[k].at[1] - at[1]) : [])));
		const from = looks > guests ? guests : 0;   // a story with its own folk repeats them; strangers in today's clothes stay out
		const least = Math.min(...used.slice(from));
		const free = used.map((count, look) => ({count, look})).filter(({count, look}) => look >= from && count <= least + 1);
		const best = free.map(({look, count}) => ({look, score: Math.min(gapTo(look), 9) - count * 1.5})).sort((a, b) => b.score - a.score)[0];
		used[best.look]++;
		worn.push(best.look);
	});
	return worn;
};

export const buildCrowd = (plan: CrowdPlan, cast: Record<string, CastEntry>, named: string[], avoid: Spot[], cut: CutOff, length: number, world: World) => {
	const group = new Group();
	const roll = seeded(plan.seed * 97 + 5);
	const members = membersOf(plan, plan.rope ? onRope(plan, world) : spotsIn(plan, avoid, cut, roll), length, roll);
	const guests = plan.cast.filter((who) => !named.includes(who)).slice(0, members.length);
	const others = guests.length >= 6 ? [] : townsfolk(Math.min(MOST_LOOKS, members.length - guests.length), plan.seed, named.map((who) => cast[who].top.colour), plan.feet);
	const looks = [...guests.map((who) => cast[who]), ...others];
	const worn = spreadLooks(members, guests.length, looks.length);
	const troupes: Troupe[] = looks.map((entry, k) => {
		const figure = buildFigure(lookOf(entry, {ppu: 96, bump: false}, k + 3), true);   // a crowd shares one body between many people, so its limbs stay straight
		const own = members.filter((_, i) => worn[i] === k);
		const actors = own.map((member, i) => {
			const figurePlan: FigurePlan = {who: `crowd ${k}`, at: member.at, lift: plan.lift, facing: member.facing, faces: [], still: false, moves: member.moves};
			return castActor(figurePlan, figure, (entry.height ?? 1) * (0.95 + roll() * 0.1), i * 7 + k);
		});
		const copies = meshesOf(figure).map((from) => {
			const to = new InstancedMesh(from.geometry, from.material, own.length);
			to.castShadow = from.castShadow;
			to.receiveShadow = from.receiveShadow;
			to.renderOrder = from.renderOrder;
			to.frustumCulled = false;
			group.add(to);
			return {from, to};
		});
		return {figure, actors, copies};
	});
	const seen: Standing[][] = troupes.map(({actors}) => actors.map(() => ({x: 0, y: 0, z: 0})));
	const pose = (t: number) => {
		for (const [k, {figure, actors, copies}] of troupes.entries()) {
			const {names} = plan.faces.findLast((face) => t >= face.t + ((k * 5) % 7) * 0.05) ?? plan.faces[0];
			figure.setFace(names[k % names.length]);
			actors.forEach((actor, i) => {
				poseActor(world, actor, t);
				seen[k][i] = {x: figure.root.position.x, y: figure.root.position.y, z: figure.root.position.z};
				for (const {from, to} of copies) to.setMatrixAt(i, from.matrixWorld);
			});
			for (const {to} of copies) {
				to.instanceMatrix.needsUpdate = true;
				to.boundingSphere = null;
			}
		}
	};
	return {group, pose, seen};
};
