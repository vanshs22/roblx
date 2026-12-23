import {AmbientLight, BufferGeometry, DoubleSide, Float32BufferAttribute, CanvasTexture, Color, DirectionalLight, Fog, Mesh, MeshBasicMaterial, type MeshStandardMaterial, type Object3D, PlaneGeometry, type Scene, SRGBColorSpace, Vector3, type WebGLRenderer} from 'three';
import {photoLight} from './photo';
import {buildBackdrop, buildScatter, type Spot} from './backdrop';
import {matte} from './body';
import {AIR, type Air, TIMES, type TimeOfDay} from './light';
import {canvasOf, seeded} from './pen';
import type {PlacePlan, ThingPlan} from './plan';
import {buildSky, skyLight} from './sky';
import {sheet} from './surfaces';
import {THINGS} from './things';
import {buildMirror, type Mirror} from './wet';

const DEG = Math.PI / 180;

export const makeThing = (plan: ThingPlan, lamps: number, seed: number, dark = false) => {
	const object = THINGS[plan.thing]({colour: plan.colour, trim: plan.trim, text: plan.text, size: plan.size, lamps, dark, seed});
	object.position.x += plan.at[0];
	object.position.y = object.position.y * plan.scale + plan.at[1];
	object.position.z += plan.at[2];
	object.rotation.y += plan.turn * DEG;
	object.scale.multiplyScalar(plan.scale);
	return object;
};

export const softShadow = (size: number, strength: number) => {
	const {canvas, pen} = canvasOf(128, 128);
	const fade = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
	fade.addColorStop(0, 'rgba(0,0,0,0.85)');
	fade.addColorStop(0.5, 'rgba(0,0,0,0.42)');
	fade.addColorStop(1, 'rgba(0,0,0,0)');
	pen.fillStyle = fade;
	pen.fillRect(0, 0, 128, 128);
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	const mesh = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({map: texture, transparent: true, opacity: strength, depthWrite: false, color: '#000000'}));
	mesh.rotation.x = -Math.PI / 2;
	mesh.renderOrder = 2;
	mesh.userData.flat = true;
	return mesh;
};

type Room = {ceiling: string; walls: string; floor: string; key: string; strength: number; fill: number; beam: string; beamStrength: number; lamps: number; exposure: number};

const ROOMS: Record<'day' | 'evening' | 'night', Room> = {
	day: {ceiling: '#f4efe6', walls: '#d9cfc0', floor: '#8c6d4f', key: '#fff3e0', strength: 2.8, fill: 0.6, beam: '#fff0cf', beamStrength: 3, lamps: 0.5, exposure: 1},
	evening: {ceiling: '#eddcc4', walls: '#cdb49a', floor: '#6d5240', key: '#ffeed8', strength: 3.2, fill: 1, beam: '#ffb878', beamStrength: 3.4, lamps: 1, exposure: 1.12},
	night: {ceiling: '#8a86a0', walls: '#6f6d8c', floor: '#4a4250', key: '#ffe6c4', strength: 3.2, fill: 1.1, beam: '#7fa0ff', beamStrength: 2.4, lamps: 1.6, exposure: 1.15},
};

const ROOM_TIMES: Record<string, keyof typeof ROOMS> = {noon: 'day', morning: 'day', overcast: 'day', golden: 'evening', sunset: 'evening', night: 'night'};

const castSun = (scene: Scene, colour: string, strength: number, toward: Vector3, centre: Vector3, reach: number, sharp: number) => {
	const sun = new DirectionalLight(colour, strength);
	sun.position.copy(toward).normalize().multiplyScalar(70).add(centre);
	sun.target.position.copy(centre);
	sun.castShadow = true;
	sun.shadow.mapSize.set(sharp, sharp);
	Object.assign(sun.shadow.camera, {left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 160});
	sun.shadow.bias = -0.0006;
	sun.shadow.normalBias = 0.034;
	sun.shadow.radius = 3.2;
	scene.add(sun, sun.target);
};

const addLight = (scene: Scene, colour: string, strength: number, toward: Vector3) => {
	const light = new DirectionalLight(colour, strength);
	light.position.copy(toward);
	scene.add(light);
};

/** Leaves that nobody sees: they stand between the sun and the edges of the acting space, so light falls in patches and beams have edges. */
const leafShade = (toward: Vector3, centre: Vector3) => {
	const roll = seeded(31);
	const sun = toward.clone().normalize();
	const spots: number[] = [];
	for (const [x, z, wide] of [[-3.4, -3.6, 1.7], [3.3, -4.6, 1.9], [-2.7, 3.2, 1.3], [3.1, 2.6, 1.2], [0.4, -7.2, 1.8], [-4.9, -6, 1.7], [4.9, -7, 1.8], [-3.2, -9, 2]]) {
		const steps = Array.from({length: 30}, (_, i) => (i / 29) * (2.6 / sun.y));
		if (steps.some((t) => Math.abs(x + sun.x * t) < 1.9 + wide && z + sun.z * t > -2.4 - wide && z + sun.z * t < 2.2 + wide && t > 0)) continue;   // it would fall on a face
		for (let i = 0; i < 90; i++) {
			const a = roll() * 6.283;
			const r = Math.sqrt(roll()) * wide;
			const p = new Vector3(centre.x + x + Math.cos(a) * r, 0, centre.z + z + Math.sin(a) * r).addScaledVector(sun, 9 + roll() * 1.5);
			const corner = () => [p.x + (roll() - 0.5) * 0.5, p.y + (roll() - 0.5) * 0.5, p.z + (roll() - 0.5) * 0.5];
			spots.push(...corner(), ...corner(), ...corner());
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(spots, 3));
	geometry.computeVertexNormals();
	const leaves = new Mesh(geometry, new MeshBasicMaterial({colorWrite: false, depthWrite: false, side: DoubleSide}));
	leaves.castShadow = true;
	leaves.userData.flat = true;
	return leaves;
};

const LOW_SUN = {back: 0, right: -90, front: 180, left: 90};

const sunsetOver = (time: TimeOfDay, side: PlacePlan['sunset_over']): TimeOfDay => {
	const sun = new Vector3(...time.sky.sun).applyAxisAngle(new Vector3(0, 1, 0), LOW_SUN[side] * DEG);
	return {...time, sky: {...time.sky, sun: [sun.x, sun.y, sun.z]}};
};

const lightOutdoors = (renderer: WebGLRenderer, scene: Scene, time: TimeOfDay, centre: Vector3, fine: boolean, leafy: boolean) => {
	scene.add(buildSky(renderer, time.sky));
	scene.environment = photoLight(renderer, time.sky.stars ? 'night' : time.sky.sun[1] < 0.35 ? 'low' : 'day', [time.sky.zenith, time.sky.zenith, time.sky.zenith, time.sky.horizon, time.sky.haze, time.sky.ground]) ?? skyLight(renderer, time.sky);
	scene.environmentIntensity = time.fill * (time.sky.stars && !time.lamps ? 1.45 : 1);
	scene.fog = new Fog(time.fog.colour, time.fog.near, time.fog.far);
	const sun = new Vector3(...time.sky.sun);
	castSun(scene, time.sun.colour, time.sun.strength, sun.clone().setY(Math.max(sun.y, 0.2)), centre, 22, fine ? 4096 : 2048);
	if (!time.sky.stars && leafy) scene.add(leafShade(sun.clone().setY(Math.max(sun.y, 0.2)), centre));
	addLight(scene, time.rim.colour, time.rim.strength, new Vector3(-sun.x, 0.6, sun.z < 0 ? 1 : -sun.z * 0.6));
	if (time.lamps > 1.2) addLight(scene, '#ffc489', 1.5, new Vector3(-0.75, 0.35, 1));
	return {lamps: time.lamps, exposure: time.exposure};
};

const lightIndoors = (renderer: WebGLRenderer, scene: Scene, room: Room, centre: Vector3, fine: boolean) => {
	scene.background = new Color(room.walls).multiplyScalar(0.2);
	scene.environment = skyLight(renderer, {sun: [0, 1, 0], zenith: room.ceiling, horizon: room.walls, haze: room.walls, sunColour: '#ffffff', cloudLit: room.ceiling, cloudShade: room.walls, clouds: 0, wisps: 0, disc: 0, glow: 0, stars: 0, ground: room.floor});
	scene.environmentIntensity = room.fill;
	castSun(scene, room.key, room.strength, new Vector3(-0.55, 0.95, 1.1), centre, 7, fine ? 4096 : 2048);
	addLight(scene, room.beam, room.beamStrength, new Vector3(-2.6, 2.2, -2.4));
	scene.add(new AmbientLight(room.key, 0.06));
	return {lamps: room.lamps, exposure: room.exposure};
};

export const lampsAt = (plan: PlacePlan, time: string, lamps?: number) => lamps ?? (plan.indoors ? ROOMS[ROOM_TIMES[time]].lamps : TIMES[time].lamps);

const UNLIT = 0.62;   // lamps off: moonlight, a dark room, and a strong blue edge on people

export type Surroundings = {air: Air; mirror: Mirror | null; dry: Object3D[]; lamps: number; exposure: number};

const FAR = 2400;

export const buildPlace = (renderer: WebGLRenderer, scene: Scene, plan: PlacePlan, time: string, centre: Vector3, avoid: Spot[], size: {lamps?: number; air?: number; room?: boolean; width: number; height: number; fine: boolean}): Surroundings => {
	const lamps = lampsAt(plan, time, size.lamps);
	const room = ROOMS[ROOM_TIMES[time]];
	const out = plan.indoors && !lamps && room.lamps > 1;
	const light = plan.indoors
		? lightIndoors(renderer, scene, {...room, lamps, ...(out ? {key: '#c6d0ff', strength: room.strength * UNLIT, fill: room.fill * 0.42, beamStrength: room.beamStrength * 2.2, exposure: 1.05} : {})}, centre, size.fine)
		: lightOutdoors(renderer, scene, {...(time === 'sunset' ? sunsetOver(TIMES.sunset, plan.sunset_over) : TIMES[time]), lamps}, centre, size.fine, !size.room && time !== 'overcast');
	const farGround = plan.far && !plan.indoors ? [plan.far.surface === 'sea' ? {surface: 'sand', colour: plan.far.colour, size: [FAR, FAR] as [number, number], at: [0, 0] as [number, number], lift: -0.05, wet: 1, shore: -FAR} : {surface: plan.far.surface, colour: plan.far.colour, size: [FAR, FAR] as [number, number], at: [0, 0] as [number, number], lift: -0.05, wet: 0}] : [];
	const grounds = [...plan.ground, ...farGround];
	const isWet = (ground: PlacePlan['ground'][number]) => ground.wet > 0 || ground.shore !== undefined;
	const sharp = size.fine ? 1.4 : 0.8;
	const mirror = grounds.some(isWet) ? buildMirror(size.width * sharp, size.height * sharp) : null;
	const dry: Object3D[] = [];
	if (plan.indoors && plan.ceiling) {
		const ceiling = new Mesh(new PlaneGeometry(30, 30), matte({color: '#f1ece0', roughness: 0.95}));
		ceiling.material.emissive.set(room.ceiling).multiplyScalar(0.42); // no light points up at it: without this it is a brown lid on every wide shot
		ceiling.rotation.x = Math.PI / 2;
		ceiling.position.y = plan.ceiling;
		scene.add(ceiling);
	}
	for (const ground of grounds) {
		const floor = sheet(ground.size[0], ground.size[1], ground.surface, ground.colour);
		floor.position.set(ground.at[0], ground.lift, ground.at[1]);
		if (mirror && isWet(ground)) {
			const material = (floor.material as MeshStandardMaterial).clone();
			mirror.wet(material, {cover: ground.wet, shore: ground.shore});
			floor.material = material;
		}
		scene.add(floor);
		if (ground.lift < 0.05) dry.push(floor);
	}
	for (const backdrop of plan.backdrop) scene.add(buildBackdrop(backdrop));
	plan.things.forEach((thing, i) => scene.add(makeThing(thing, light.lamps, i + 1, size.lamps === 0)));
	for (const scatter of plan.scatter) scene.add(buildScatter(scatter, avoid));
	const thick = size.air ?? 1;
	const kind = plan.indoors || size.room ? AIR[lamps ? 'room' : 'dark_room'] : AIR[time];
	const air = {...kind, mist: kind.mist * thick, beams: kind.beams * Math.sqrt(thick), dust: Math.round(kind.dust * Math.min(2, thick))};
	return {mirror, dry, air, ...light};
};
