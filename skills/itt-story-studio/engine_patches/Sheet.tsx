import {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {Box3, PerspectiveCamera, Scene, Vector3} from 'three';
import {buildFigure, STUD} from './body';
import {buildRig, drawnBox, FACE_AREA, mouthFault} from './builds';
import {eyeFaults} from './faces';
import {castActor, keepThings, placeThing, poseActor, prepareReaches, type World} from './moves';
import {crossingsWithin} from './overlap';
import {buildFinish, buildRenderer, closeRenderer} from './pipeline';
import {buildPlace, makeThing} from './place';
import type {BuildPlan, CastEntry, FigurePlan, MovePlan, PlacePlan, Plan, SheetPlan, ThingPlan} from './plan';
import {buildStage} from './stage';
import {lookOf} from './wardrobe';

const STUDIO: PlacePlan = {name: 'studio', indoors: false, sunset_over: 'back', ground: [{surface: 'paving', size: [60, 60], at: [0, 0], lift: 0, wet: 0}], backdrop: [{kind: 'hills', at: [0, -30]}], things: [], scatter: []};

const label = (pen: CanvasRenderingContext2D, text: string, x: number, y: number, size: number) => {
	pen.font = `700 ${size}px "Segoe UI", sans-serif`;
	pen.fillStyle = '#101216';
	pen.fillRect(x, y - size * 1.15, pen.measureText(text).width + size, size * 1.5);
	pen.fillStyle = '#ffe28a';
	pen.fillText(text, x + size * 0.5, y);
};

const studio = (plan: Plan, who: string, w: number, h: number) => {
	const hidden = document.createElement('canvas');
	const renderer = buildRenderer(hidden, w, h, true);
	const scene = new Scene();
	const camera = new PerspectiveCamera(22, w / h, 0.12, 900);
	const entry = plan.cast[who];
	const scale = entry.height ?? 1;
	const figure = buildFigure(lookOf(entry, {ppu: 330, bump: true}, 5));
	scene.add(figure.root);
	const actor = castActor({who, at: [0, 0], lift: 0, facing: 0, moves: [], faces: [], still: false}, figure, scale, 2);
	const world: World = {actors: new Map([[who, actor]]), things: new Map(), sizes: new Map(), camera: () => new Vector3(0, 1.5, 6), ropes: new Map(), posing: new Set(), clock: 0};
	const around = buildPlace(renderer, scene, STUDIO, 'noon', new Vector3(), [], {width: w, height: h, fine: true});
	const finish = buildFinish(renderer, scene, camera, around.exposure);
	const shoot = (angle: number, span: number, y: number, face: string) => {
		poseActor(world, actor, 1);
		figure.setFace(face);
		const far = span / 2 / Math.tan((11 * Math.PI) / 180);
		camera.position.set(Math.sin(angle) * far, y + far * 0.05, Math.cos(angle) * far);
		camera.lookAt(0, y, 0);
		scene.updateMatrixWorld(true);
		camera.updateMatrixWorld(true);
		finish.draw(1, {distance: far, deep: 0.5, strength: Math.min(1, 3 / far)});
		return hidden;
	};
	const faceFaults = (faces: string[]) => faces.flatMap((face) => eyeFaults(figure.look.head, figure.look.face, face) ?? []);
	return {shoot, scale, faceFaults, close: () => closeRenderer(renderer)};
};

const drawCast = (pen: CanvasRenderingContext2D, plan: Plan, who: string[]) => {
	const h = plan.height / who.length;
	const w = plan.width / 4;
	who.forEach((name, row) => {
		const room = studio(plan, name, Math.round(w), Math.round(h));
		const tall = 6.4 * STUD * room.scale;
		const views: [number, number, number, string][] = [
			[0.25, tall * 1.06, tall * 0.5, 'smile'],
			[-0.9, tall * 1.06, tall * 0.5, 'happy'],
			[3.5, tall * 1.06, tall * 0.5, 'smile'],
			[0.42, 1.05 * room.scale, 1.6 * room.scale, 'surprised'],
		];
		views.forEach(([angle, span, y, face], k) => pen.drawImage(room.shoot(angle, span, y, face), k * w, row * h, w, h));
		label(pen, name, 10, row * h + 34, 22);
		room.close();
	});
};

export const FACES_ACROSS = 6;

const drawBuildFaces = (pen: CanvasRenderingContext2D, plan: Plan, who: string, faces: string[], top: number) => {
	const w = plan.width / FACES_ACROSS;
	const hidden = document.createElement('canvas');
	const renderer = buildRenderer(hidden, Math.round(w), Math.round(w), true);
	const scene = new Scene();
	const camera = new PerspectiveCamera(24, 1, 0.02, 3000);
	const around = buildPlace(renderer, scene, STUDIO, 'noon', new Vector3(), [], {width: w, height: w, fine: true});
	const finish = buildFinish(renderer, scene, camera, around.exposure);
	const showing = [{t: -1, face: 'smile'}];
	const rig = buildRig(plan.builds[who], {build: who, name: who, at: [0, 0, 0], facing: 0, height: null, moves: [], faces: showing}, 5);
	scene.add(rig.root);
	const faults: string[] = [];
	faces.forEach((face, i) => {
		showing[0].face = face;
		rig.pose(1);
		scene.updateMatrixWorld(true);
		const box = rig.faces.length ? rig.faces.reduce((all, plane) => all.union(drawnBox(plane)), new Box3()) : drawnBox(rig.root);
		const aim = box.getCenter(new Vector3());
		const span = Math.max(0.3, box.getSize(new Vector3()).length() * 1.3);
		const far = span / 2 / Math.tan((12 * Math.PI) / 180);
		camera.position.set(aim.x + Math.sin(0.25) * far, aim.y + far * 0.05, aim.z + Math.cos(0.25) * far);
		camera.lookAt(aim);
		camera.updateMatrixWorld(true);
		finish.draw(1, {distance: far, deep: far, strength: 0.05});
		const x = (i % FACES_ACROSS) * w;
		const y = top + Math.floor(i / FACES_ACROSS) * w;
		pen.drawImage(hidden, x, y, w, w);
		label(pen, face, x + 4, y + w - 8, 18);
		for (const plane of rig.faces) {
			const fault = eyeFaults(FACE_AREA, plane.userData.faceStyle, face);
			if (fault && (plane.userData.faceParts ?? ['eyes']).includes('eyes')) faults.push(`${who} ${fault}`);
		}
	});
	console.debug(`KIT|${JSON.stringify({faces: who, faults: [...new Set(faults)]})}`);
	closeRenderer(renderer);
};

const drawFaces = (pen: CanvasRenderingContext2D, plan: Plan, who: string, faces: string[], top: number) => {
	if (plan.builds[who] && !plan.cast[who]) return drawBuildFaces(pen, plan, who, faces, top);
	const across = FACES_ACROSS;
	const w = plan.width / across;
	const room = studio(plan, who, Math.round(w), Math.round(w));
	faces.forEach((face, i) => {
		const x = (i % across) * w;
		const y = top + Math.floor(i / across) * w;
		pen.drawImage(room.shoot(0, 0.72 * room.scale, 1.57 * room.scale, face), x, y, w, w);
		label(pen, face, x + 4, y + w - 8, 18);
	});
	console.debug(`KIT|${JSON.stringify({faces: who, faults: room.faceFaults(faces)})}`);
	room.close();
};

const POSE_AT: Record<string, number> = {walk: 0.48, run: 0.35, jump: 0.4, recoil: 0.2, pick_up: 0.5, put_down: 0.5, hand_over: 0.5, doze: 2, cheer: 1.8};

const rehearse = (who: string, move: string): {figures: FigurePlan[]; things: ThingPlan[]} => {
	const gives = move === 'hand_over';
	const handles = ['pick_up', 'put_down', 'hand_over'].includes(move);
	const plan: MovePlan = {t: 0, move, length: null, target: move === 'look' ? [3, 1.5, 3] : 'camera', facing: move === 'turn' ? 60 : undefined, to: move === 'put_down' ? [0, 0.55] : [0, 5], thing: handles ? 'ball' : undefined, partner: gives ? 'partner' : undefined};
	const base = {lift: 0, faces: [], still: false};
	const other: FigurePlan = {...base, who: 'partner', at: [1.1, 0], facing: -60, moves: [{t: 0, move: 'receive', length: null, thing: 'ball', partner: who, hand: 'left'}]};
	return {
		figures: [{...base, who, at: [0, 0], facing: gives ? 60 : 0, moves: [plan]}, ...(gives ? [other] : [])],
		things: handles ? [{thing: 'ball', name: 'ball', at: [0, 0, 0.55], turn: 0, scale: 1, held: move === 'pick_up' ? undefined : {who, hand: 'right'}}] : [],
	};
};

const drawMoves = (pen: CanvasRenderingContext2D, plan: Plan, who: string, moves: string[]) => {
	const across = 8;
	const w = plan.width / across;
	const h = w * 1.2;
	const hidden = document.createElement('canvas');
	const renderer = buildRenderer(hidden, Math.round(w), Math.round(h), true);
	const scene = new Scene();
	const camera = new PerspectiveCamera(26, w / h, 0.12, 900);
	const around = buildPlace(renderer, scene, STUDIO, 'noon', new Vector3(), [], {width: w, height: h, fine: true});
	const finish = buildFinish(renderer, scene, camera, around.exposure);
	const entry = plan.cast[who];
	const cast = new Map([who, 'partner'].map((name, i) => [name, buildFigure(lookOf(entry, {ppu: 200, bump: true}, i + 5))]));
	const faults: string[] = [];
	moves.filter((move) => move !== 'grab').forEach((move, i) => {
		const {figures, things} = rehearse(who, move);
		const actors = new Map(figures.map((figure, k) => [figure.who, castActor(figure, cast.get(figure.who)!, entry.height ?? 1, k + 2)]));
		const world: World = {actors, things: keepThings(figures, things), sizes: new Map(), camera: () => new Vector3(1, 1.5, 6), ropes: new Map(), posing: new Set(), clock: 0};
		prepareReaches(world);
		const t = POSE_AT[move] ?? 0.75;
		for (const actor of actors.values()) {
			scene.add(actor.figure.root);
			poseActor(world, actor, t);
		}
		const held = things.map((thing) => {
			const object = makeThing({...thing, at: [0, 0, 0]}, 0, 3);
			const {spot, turned} = placeThing(world, thing.name!, t);
			object.position.copy(spot);
			object.quaternion.copy(turned);
			scene.add(object);
			return object;
		});
		const {figure} = actors.get(who)!;
		const worst = crossingsWithin(figure).reduce((a, b) => (b.metres > a.metres ? b : a));
		const bad = worst.metres > 0.05;
		if (bad) faults.push(`${move}: ${worst.parts} pass ${Math.round(worst.metres * 100)} cm into each other.`);
		const middle = figure.root.position;
		[0.35, 1.45].forEach((angle, k) => {
			const far = 2.9 / 2 / Math.tan((13 * Math.PI) / 180);
			const x = ((i * 2 + k) % across) * w;
			const y = Math.floor((i * 2 + k) / across) * h;
			camera.position.set(middle.x + 0.2 + Math.sin(angle) * far, 1.4, middle.z + Math.cos(angle) * far);
			camera.lookAt(middle.x + 0.2, 1.1, middle.z);
			scene.updateMatrixWorld(true);
			camera.updateMatrixWorld(true);
			finish.draw(1, {distance: far, deep: 3, strength: 0.1});
			pen.drawImage(hidden, x, y, w - 2, h - 2);
			label(pen, k ? `${worst.parts} ${Math.round(worst.metres * 100)} cm` : move, x + 2, y + h - 10, k ? 13 : 18);
		});
		for (const actor of actors.values()) scene.remove(actor.figure.root);
		for (const object of held) scene.remove(object);
	});
	console.debug(`KIT|${JSON.stringify({moves: who, faults})}`);
	closeRenderer(renderer);
};

const drawThings = (pen: CanvasRenderingContext2D, plan: Plan, things: string[]) => {
	const across = 8;
	const w = plan.width / across;
	const hidden = document.createElement('canvas');
	const renderer = buildRenderer(hidden, Math.round(w), Math.round(w), true);
	const scene = new Scene();
	const camera = new PerspectiveCamera(26, 1, 0.05, 900);
	const around = buildPlace(renderer, scene, STUDIO, 'noon', new Vector3(), [], {width: w, height: w, fine: true});
	const finish = buildFinish(renderer, scene, camera, around.exposure);
	things.forEach((thing, i) => {
		const object = makeThing({thing, at: [0, 0, 0], turn: 0, scale: 1, text: ['wall', 'view_window'].includes(thing) ? undefined : 'HELLO'}, 0.6, i + 3);
		scene.add(object);
		const box = new Box3().setFromObject(object);
		const middle = box.getCenter(new Vector3());
		const size = box.getSize(new Vector3());
		const far = (Math.max(size.x, size.y, size.z * 0.8) * 0.66) / Math.tan((13 * Math.PI) / 180) + size.z / 2;
		camera.position.set(middle.x + Math.sin(0.45) * far, middle.y + far * 0.16, middle.z + Math.cos(0.45) * far);
		camera.lookAt(middle);
		scene.updateMatrixWorld(true);
		camera.updateMatrixWorld(true);
		finish.draw(1, {distance: far, deep: far, strength: 0.05});
		const x = (i % across) * w;
		const y = Math.floor(i / across) * w;
		pen.drawImage(hidden, x, y, w - 2, w - 2);
		label(pen, `${thing} ${size.y.toFixed(1)}m`, x + 2, y + w - 8, 15);
		scene.remove(object);
	});
	closeRenderer(renderer);
};

const STAND_IN: CastEntry = {skin: '#f3c9a4', hair: {style: 'swept', colour: '#5a3a22'}, top: {kind: 'hoodie', colour: '#2f7fd0', trim: '#fff3cf'}, legs: {kind: 'jeans', colour: '#2f4f86'}, shoes: '#d23b32'};

const BUILD_VIEWS: [string, number, number, string, number][] = [
	['beside', 0.35, 0.06, 'smile', 0],
	['front', 0.5, 0.05, 'smile', 0],
	['side', 1.5708, 0.02, 'smile', 0],
	['back', 3.4, 0.1, 'smile', 0],
	['face', 0.25, 0.05, 'scared', 0],
	['walk', 1.5708, 0.02, 'happy', 0.55],
	['run', 1.5708, 0.02, 'angry', 0.45],
];

const drawBuilds = (pen: CanvasRenderingContext2D, plan: Plan, builds: string[]) => {
	const across = BUILD_VIEWS.length;
	const w = plan.width / across;
	const h = plan.height / builds.length;
	const hidden = document.createElement('canvas');
	const renderer = buildRenderer(hidden, Math.round(w), Math.round(h), true);
	const scene = new Scene();
	const camera = new PerspectiveCamera(24, w / h, 0.05, 3000);
	const around = buildPlace(renderer, scene, STUDIO, 'noon', new Vector3(), [], {width: w, height: h, fine: true});
	const finish = buildFinish(renderer, scene, camera, around.exposure);
	const faults: string[] = [];
	const [personName, personEntry] = Object.entries(plan.cast)[0] ?? ['a person', STAND_IN];
	const person = buildFigure(lookOf(personEntry, {ppu: 330, bump: true}, 5));
	const personScale = personEntry.height ?? 1;
	const actor = castActor({who: personName, at: [0, 0], lift: 0, facing: 20, moves: [], faces: [], still: false}, person, personScale, 2);
	const world: World = {actors: new Map([[personName, actor]]), things: new Map(), sizes: new Map(), camera: () => new Vector3(0, 1.5, 6), ropes: new Map(), posing: new Set(), clock: 0};
	builds.forEach((name, row) => {
		const file = plan.builds[name];
		const base: BuildPlan = {build: name, name, at: [0, 0, 0], facing: 0, height: null, moves: [], faces: []};
		BUILD_VIEWS.forEach(([view, angle, rise, face, t], k) => {
			const moving = view === 'walk' || view === 'run';
			const rig = buildRig(file, {...base, moves: moving ? [{t: 0, move: view, length: null, to: [0, 0, 60]}] : [], faces: [{t: -1, face}]}, 5 + row);
			scene.add(rig.root);
			rig.pose(t);
			const {spot} = rig.placeAt(t);
			const box = drawnBox(rig.root);
			if (view === 'beside') {
				actor.plan.at = [box.min.x - 0.55 * personScale, 0];
				poseActor(world, actor, 1);
				person.setFace('smile');
				scene.add(person.root);
				scene.updateMatrixWorld(true);
				box.union(new Box3().setFromObject(person.root));
			}
			const size = box.getSize(new Vector3());
			const middle = box.getCenter(new Vector3());
			const aim = view === 'face' && rig.face ? rig.face.getWorldPosition(new Vector3()) : middle;
			const span = view === 'face' && rig.face ? Math.max(0.3, drawnBox(rig.face).getSize(new Vector3()).length() * 1.6) : Math.max(size.x, size.y, size.z) * 1.25;
			const far = span / 2 / Math.tan((12 * Math.PI) / 180) + (view === 'face' ? 0 : size.z / 2);
			camera.position.set(aim.x + Math.sin(angle) * far, aim.y + far * rise + (view === 'face' ? 0 : size.y * 0.15), aim.z + Math.cos(angle) * far);
			camera.lookAt(aim);
			scene.updateMatrixWorld(true);
			camera.updateMatrixWorld(true);
			finish.draw(1, {distance: far, deep: far, strength: 0.05});
			pen.drawImage(hidden, k * w, row * h, w - 2, h - 2);
			scene.remove(person.root);
			label(pen, k ? view : `${name} ${rig.tall.toFixed(2)}m beside ${personName}`, k * w + 4, row * h + h - 10, 18);
			if (view === 'front') {
				faults.push(...[mouthFault(rig) ?? []].flat());
				const deep = rig.sunk();
				if (deep > 0.02) faults.push(`${name}: at rest the body goes ${Math.round(deep * 100)} cm into the ground. Make legs or wheels its lowest parts, or give the build "ground": false if it floats, swims or stands on nothing.`);
				spot.set(0, 0, 0);
			}
			if (moving) {
				const worst = new Map<string, number>();
				for (let s = 0.2; s < 1.6; s += 0.05) {
					rig.pose(s);
					for (const {parts, metres} of rig.crossingsWithin()) worst.set(parts, Math.max(worst.get(parts) ?? 0, metres));
				}
				for (const [parts, metres] of worst) if (metres > Math.max(0.04, rig.tall * 0.03)) faults.push(`${name}, ${view}: ${parts} pass ${Math.round(metres * 100)} cm into each other.`);
			}
			scene.remove(rig.root);
		});
	});
	console.debug(`KIT|${JSON.stringify({builds, faults: [...new Set(faults)]})}`);
	closeRenderer(renderer);
};

const drawStrip = (pen: CanvasRenderingContext2D, plan: Plan, sheet: Extract<SheetPlan, {kind: 'strip'}>) => {
	const shot = plan.shots.find((entry) => entry.name === sheet.shot)!;
	const hidden = document.createElement('canvas');
	const renderer = buildRenderer(hidden, 1080, 1920, false);
	const stage = buildStage(renderer, plan, shot, 1080, 1920);
	const across = 10;
	const cell = plan.width / across;
	const seen = sheet.times.filter((t) => {
		stage.pose(t);
		const [x0, y0, x1, y1] = stage.boxOf(sheet.who, sheet.part);
		return x1 > 60 && x0 < 1020 && y1 > 60 && y0 < 1860;
	});
	seen.forEach((t, i) => {
		stage.draw(t);
		const [x0, y0, x1, y1] = stage.boxOf(sheet.who, sheet.part);
		const side = Math.max(x1 - x0, y1 - y0) * 1.12;
		const x = (i % across) * cell;
		const y = Math.floor(i / across) * cell;
		pen.drawImage(hidden, (x0 + x1 - side) / 2, (y0 + y1 - side) / 2, side, side, x, y, cell - 2, cell - 2);
		label(pen, (shot.from + t).toFixed(2), x + 2, y + cell - 8, 15);
	});
	closeRenderer(renderer);
};

export const Sheet: React.FC<{plan: Plan}> = ({plan}) => {
	const canvas = useRef<HTMLCanvasElement>(null);
	useLayoutEffect(() => {
		const pen = canvas.current!.getContext('2d')!;
		const sheet = plan.sheet!;
		pen.fillStyle = '#101216';
		pen.fillRect(0, 0, plan.width, plan.height);
		if (sheet.kind === 'cast') drawCast(pen, plan, sheet.who);
		if (sheet.kind === 'faces') sheet.who.forEach((who, i) => drawFaces(pen, plan, who, sheet.faces, (i * plan.height) / sheet.who.length));
		if (sheet.kind === 'moves') drawMoves(pen, plan, sheet.who, sheet.moves);
		if (sheet.kind === 'things') drawThings(pen, plan, sheet.things);
		if (sheet.kind === 'strip') drawStrip(pen, plan, sheet);
		if (sheet.kind === 'builds') drawBuilds(pen, plan, sheet.builds);
	}, [plan]);
	return (
		<AbsoluteFill>
			<canvas ref={canvas} width={plan.width} height={plan.height} />
		</AbsoluteFill>
	);
};
