import type {BackdropPlan, ScatterPlan} from './backdrop';
import type {DrawnPart} from './faces';

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

export type Garment = {kind: string; colour: string; trim?: string; second?: string; text?: string; emblem?: string};
export type Feet = {kind: string; colour?: string; trim?: string; size?: number; off?: 'left' | 'right'};
export type CastEntry = {
	skin: string;
	build?: 'human' | 'blocky';   // human unless a cast entry asks for the old box figure
	hair?: {style: string; colour: string; band?: string};
	eyes?: string;
	top: Garment;
	legs: Garment;
	shoes?: string;
	feet?: Feet;
	soles?: string;
	hat?: Garment;
	extras?: {kind: string; colour?: string}[];
	height?: number;
};

export type Target = 'camera' | {who: string} | {thing: string} | Vec3;

export type MovePlan = {on?: 'back' | 'waist'; 
	t: number;
	move: string;
	length: number | null;
	to?: Vec2;
	facing?: number;
	speed?: number;
	bend?: number;
	target?: Target;
	thing?: string;
	hand?: 'left' | 'right';
	partner?: string;
	seat?: number;
	height?: number;
	rope?: string;
	along?: number;
	high?: boolean;
	flight?: number;
};

export type RidePlan = {build: string; part: string | null; seat: Vec3};

export type FigurePlan = {
	frozen?: [number, number];   // [second of the shot from which the body holds, second of the performance it holds]
	who: string;
	rides?: RidePlan;
	at: Vec2;
	lift: number;
	facing: number;
	moves: MovePlan[];
	faces: {t: number; face: string}[];
	still: boolean;
};

export type ThingPlan = {worn?: 'back' | 'waist'; weight?: number; carry?: 'hand' | 'both' | 'shoulder' | 'under_arm' | 'drag'; thing: string; name?: string; at: Vec3; turn: number; scale: number; colour?: string; trim?: string; text?: string; size?: Vec3; held?: {who: string; hand: 'left' | 'right'}; spins?: {t: number; speed: number}};

export type RopeEnd = {who: string; hand: 'left' | 'right'} | {thing: string} | Vec3;
export type RopePlan = {name: string; from: RopeEnd; to: RopeEnd; through: Vec3[]; slack: number; sway: number; thick: number; colour: string; thrown: number | null; flight: number};

export type PilePlan = {thing: string; count: number; at: Vec3; wide: number; scale: number; colours: string[]; lifts: number | null; toward: Vec3; seed: number};

export type BirdsPlan = {count: number; from: Vec2; to: Vec2; lift: number; speed: number; gap: number; size: number; colours: string[]; seed: number};

export type CrowdPlan = {
	cast: string[];
	count: number;
	area: [number, number, number, number];
	lift: number;
	move: string;
	moves: {t: number; move: string; share: number; length: number | null; height: Vec2; spread: number; drift: Vec2; target?: Target; high?: boolean}[];
	height: Vec2;
	rope: {name: string; along: Vec2} | null;
	facing: number | Vec2;
	attention: number;
	faces: {t: number; names: string[]}[];
	seed: number;
	gap: number;
	feet?: Feet;
};

export type BuildFace = {eyes: string; size: number; raise: number; across: number; side: string; draw: string[]};
export type BuildSwing = {axis: 'x' | 'y' | 'z'; size: number; speed: number; phase: number; while: string};
export type BuildPart = {name: string; shape: string; size: Vec3; at: Vec3; on: string | null; joint: Vec3; turn: Vec3; colour: string; trim: string; look: string; kind: string; face: BuildFace | null; round: number; when?: string[] | null; shadow?: boolean; swing?: BuildSwing | null};
export type BuildFile = {name: string; parts: BuildPart[]; piece?: string; ground?: boolean; shadow?: boolean};
export type BuildMove = {t: number; move: string; length: number | null; to?: Vec3; facing?: number; speed?: number; target?: Target; height?: number};
export type ShotWord = {text: string; start: number};
export type BuildPlan = {build: string; name: string; at: Vec3; facing: number; height: number | null; moves: BuildMove[]; faces: {t: number; face: string}[]; on?: {who: string; part: string}; words?: ShotWord[]; shot?: {name: string; length: number}};

export type EffectPlan = {effect: string; t0: number; t1: number; who?: string; hand?: 'left' | 'right'; thing?: string; at?: Vec3; rise: number; size: number; amount: number; colour?: string; text?: string};

export type SayPlan = {who: string; text: string; t0: number; t1: number; lean?: number};

export type GroundPlan = {surface: string; colour?: string; size: Vec2; at: Vec2; lift: number; wet: number; shore?: number};

export type PlacePlan = {
	name: string;
	indoors: boolean;
	ceiling?: number;
	sunset_over: 'back' | 'front' | 'left' | 'right';
	ground: GroundPlan[];
	far?: {surface: string; colour?: string} | null;
	backdrop: BackdropPlan[];
	things: ThingPlan[];
	scatter: ScatterPlan[];
};

export type CameraKey = {
	t: number;
	from?: Vec3;
	look?: Vec3;
	on?: string;
	include?: string[];
	framing?: string;
	side?: number; yaw?: number;
	rise?: number;
	slide?: number;
	fov?: number;
	focus?: string | number;
	tilt?: number;
};
export type CameraPlan = {move?: string; keys: CameraKey[]; follow?: string; eyes_of?: string; sway: number; blur: number};

export type ShotPlan = {
	name: string;
	from: number;
	to: number;
	clock?: number;
	scene?: string;
	events?: {t: number; what: string}[];
	stopped?: number;   // time stands still: crowd, birds and ropes hold
	warp?: [number, number][];   // [second of the shot, second of the performance]: slow motion and frozen frames, while the voice goes on
	time: string;
	lamps?: number;
	air?: number;
	place: PlacePlan;
	figures: FigurePlan[];
	crowds: CrowdPlan[];
	things: ThingPlan[];
	ropes: RopePlan[];
	piles: PilePlan[];
	birds: BirdsPlan[];
	builds: BuildPlan[];
	builds_seen: {who: string; from: number; to: number}[];
	parts?: {name: string; where: string}[];
	effects: EffectPlan[];
	says: SayPlan[];
	camera: CameraPlan;
	must_see: {who: string; from: number; to: number}[];
	captions?: number;
	matters: {thing: string; from: number; to: number; why: string}[];
};

export type Caption = {text: string; start: number; end: number; colour?: string; size?: number; parts?: {text: string; colour: string}[]; style?: 'cinematic'};

export type SheetPlan =
	| {kind: 'cast'; who: string[]}
	| {kind: 'faces'; who: string[]; faces: string[]}
	| {kind: 'strip'; shot: string; who: string; part: 'head' | 'body'; times: number[]}
	| {kind: 'moves'; who: string; moves: string[]}
	| {kind: 'things'; things: string[]}
	| {kind: 'builds'; builds: string[]}
	| {kind: 'names'};

export type Plan = {
	name: string;
	fps: number;
	width: number;
	height: number;
	frames: number;
	fine: boolean;
	preview: string;
	cast: Record<string, CastEntry>;
	builds: Record<string, BuildFile>;
	faces: Record<string, DrawnPart[]>;
	captions: Caption[];
	shots: ShotPlan[];
	sheet: SheetPlan | null;
	measure: boolean;
	every_picture: boolean;
};
