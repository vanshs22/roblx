import {BACKDROP_NAMES, SCATTER_NAMES} from './backdrop';
import {BUILD_MOVES, PART_KINDS, PART_LOOKS, PART_SHAPES} from './builds';
import {FRAMING_NAMES} from './camera';
import {EFFECT_NAMES} from './effects';
import {FACE_NAMES, MOUTH_NAMES} from './faces';
import {TIMES} from './light';
import {MOVE_NAMES} from './moves';
import type {Garment, Plan} from './plan';
import {SURFACES} from './surfaces';
import {THING_NAMES} from './things';
import {CHOICES} from './wardrobe';

export const NAMES = {...CHOICES, face: [...FACE_NAMES, ...MOUTH_NAMES.map((mouth) => `talk-${mouth}`), ...MOUTH_NAMES.flatMap((mouth) => FACE_NAMES.map((mood) => `talk-${mouth}~${mood}`))], move: MOVE_NAMES, thing: THING_NAMES, effect: EFFECT_NAMES, surface: SURFACES, backdrop: BACKDROP_NAMES, scatter: SCATTER_NAMES, time: Object.keys(TIMES), framing: FRAMING_NAMES, build_move: BUILD_MOVES, part_shape: PART_SHAPES, part_kind: PART_KINDS, part_look: PART_LOOKS};

const COLOUR = /^#[0-9a-f]{6}$/i;

export const checkNames = (plan: Plan) => {
	const faults = new Set<string>();
	const known = (kind: keyof typeof NAMES, value: string | undefined, where: string, extra: string[] = []) => {
		if (value === undefined || NAMES[kind].includes(value) || extra.includes(value)) return;
		faults.add(`${where}: there is no ${kind} called "${value}". Choose from ${[...NAMES[kind], ...extra].join(', ')}.`);
	};
	const coloured = (value: string | undefined, where: string) => {
		if (value !== undefined && !COLOUR.test(value)) faults.add(`${where}: "${value}" is not a colour like #3a7bd5.`);
	};
	const garment = (kind: 'top' | 'legs' | 'hat', worn: Garment | undefined, where: string) => {
		if (!worn) return;
		known(kind, worn.kind, where);
		known('emblem', worn.emblem, where);
		for (const value of [worn.colour, worn.trim, worn.second]) coloured(value, where);
	};
	for (const [who, entry] of Object.entries(plan.cast)) {
		const where = `cast "${who}"`;
		coloured(entry.skin, where);
		garment('top', entry.top, `${where} top`);
		garment('legs', entry.legs, `${where} legs`);
		garment('hat', entry.hat, `${where} hat`);
		known('hair', entry.hair?.style, where);
		coloured(entry.hair?.colour, `${where} hair`);
		known('eyes', entry.eyes, where);
		known('feet', entry.feet?.kind, `${where} feet`);
		for (const value of [entry.feet?.colour, entry.feet?.trim]) coloured(value, `${where} feet`);
		for (const extra of entry.extras ?? []) known('extras', extra.kind, where);
	}
	const added = Object.keys(plan.faces);
	for (const [name, file] of Object.entries(plan.builds ?? {})) {
		for (const part of file.parts) {
			const where = `build "${name}" part "${part.name}"`;
			known('part_shape', part.shape, where);
			known('part_kind', part.kind, where);
			known('part_look', part.look, where);
			known('eyes', part.face?.eyes, where);
			coloured(part.colour, where);
			coloured(part.trim, where);
		}
	}
	for (const shot of plan.shots) {
		const where = `shot "${shot.name}"`;
		known('time', shot.time, where);
		for (const ground of shot.place.ground) known('surface', ground.surface, where);
		for (const backdrop of shot.place.backdrop) known('backdrop', backdrop.kind, where);
		for (const scatter of shot.place.scatter) known('scatter', scatter.kind, where);
		for (const thing of [...shot.place.things, ...shot.things]) {
			known('thing', thing.thing, where);
			coloured(thing.colour, `${where} ${thing.thing}`);
			coloured(thing.trim, `${where} ${thing.thing}`);
		}
		for (const pile of shot.piles) {
			known('thing', pile.thing, `${where} pile`);
			for (const colour of pile.colours) coloured(colour, `${where} pile`);
		}
		for (const {colours} of shot.birds) for (const colour of colours) coloured(colour, `${where} birds`);
		for (const {colour, name} of shot.ropes) coloured(colour, `${where} rope ${name}`);
		for (const effect of shot.effects) {
			known('effect', effect.effect, where);
			coloured(effect.colour, `${where} ${effect.effect}`);
		}
		for (const key of shot.camera.keys) known('framing', key.framing, `${where} camera`);
		for (const build of shot.builds ?? []) {
			for (const {move} of build.moves) known('build_move', move, `${where} ${build.name}`);
			for (const {face} of build.faces) known('face', face, `${where} ${build.name}`, added);
		}
		for (const crowd of shot.crowds) {
			known('move', crowd.move, `${where} crowd`);
			known('feet', crowd.feet?.kind, `${where} crowd`);
			for (const {move} of crowd.moves) known('move', move, `${where} crowd`);
			for (const {names} of crowd.faces) for (const face of names) known('face', face, `${where} crowd`, added);
		}
		for (const figure of shot.figures) {
			for (const {move} of figure.moves) if (move !== 'receive' && move !== 'catch') known('move', move, `${where} ${figure.who}`);
			for (const {face} of figure.faces) known('face', face, `${where} ${figure.who}`, added);
		}
	}
	if (faults.size) throw new Error(`NAMES|${[...faults].join('\n')}|NAMES`);
};
