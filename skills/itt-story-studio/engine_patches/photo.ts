// Photographed surfaces and light (tools/polyhaven.py). Everything is ready before the first picture; without the photos the engine paints by hand.
import {BufferAttribute, BufferGeometry, Color, DataTexture, DataUtils, DoubleSide, EquirectangularReflectionMapping, Float32BufferAttribute, HalfFloatType, LinearFilter, Mesh, MeshStandardMaterial, PMREMGenerator, RepeatWrapping, SRGBColorSpace, Texture, Vector2, type WebGLRenderer} from 'three';
import {LIGHTS, MODELS, PHOTOS} from './photo-data';

const HAS_PAGE = typeof Image !== 'undefined';
const pictures = new Map<string, HTMLImageElement>();

const load = async (name: string, data?: string) => {
	if (!data) return;
	const image = new Image();
	image.src = `data:image/jpeg;base64,${data}`;
	await image.decode();
	pictures.set(name, image);
};

export const photosReady = HAS_PAGE
	? Promise.all([
			...Object.entries(PHOTOS).flatMap(([kind, photo]) => (['map', 'normal', 'rough'] as const).map((part) => load(`${kind} ${part}`, photo[part]))),
			...Object.entries(MODELS).flatMap(([kind, model]) => (['map', 'bump', 'holes'] as const).map((part) => load(`${kind} ${part}`, model[part]))),
		])
	: Promise.resolve([]);

const textureOf = (kind: string, part: string) => {
	const texture = new Texture(pictures.get(`${kind} ${part}`));
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.anisotropy = 8;
	if (part === 'map') texture.colorSpace = SRGBColorSpace;
	texture.needsUpdate = true;
	return texture;
};

const MEAN = 0.5;   // polyhaven.py brings every photo to this mean light: the colour of the story is kept

/** The photo in the colour the story asks for, or null when there is none. One tile covers `metres`. */
export const photo = (kind: string, colour: string) => {
	const known = PHOTOS[kind];
	if (!known || !pictures.has(`${kind} rough`)) return null;
	const material = new MeshStandardMaterial({map: textureOf(kind, 'map'), normalMap: textureOf(kind, 'normal'), normalScale: new Vector2(known.depth, known.depth), roughnessMap: textureOf(kind, 'rough'), roughness: 1, color: new Color(colour).multiplyScalar(1 / MEAN)});
	return {material, metres: known.metres};
};

/** Lays a photo on any shape in true size: each face takes the two directions it lies in. */
export const layFlat = (geometry: BufferGeometry, metres: number) => {
	const loose = geometry.index ? geometry.toNonIndexed() : geometry;
	const p = loose.attributes.position;
	const n = loose.attributes.normal;
	const uv: number[] = [];
	for (let i = 0; i < p.count; i += 3) {
		const [x, y, z] = [0, 1, 2].map((k) => Math.abs(n.getComponent(i, k) + n.getComponent(i + 1, k) + n.getComponent(i + 2, k)));
		const [a, b] = y >= x && y >= z ? [0, 2] : x >= z ? [2, 1] : [0, 1];
		for (let k = i; k < i + 3; k++) uv.push(p.getComponent(k, a) / metres, p.getComponent(k, b) / metres);
	}
	loose.setAttribute('uv', new Float32BufferAttribute(uv, 2));
	return loose;
};

/** Real light of a real place for reflections and soft shade, or null. */
export const photoLight = (renderer: WebGLRenderer, kind: string, colours: string[]) => {
	const known = LIGHTS[kind];
	if (!known) return null;
	const bytes = Uint8Array.from(atob(known.half), (each) => each.charCodeAt(0));
	const [w, h] = known.size;
	const half = new Uint16Array(bytes.buffer);
	const mean = colours.reduce((sum, each) => sum.add(new Color(each)), new Color(0, 0, 0)).multiplyScalar(1 / colours.length).toArray();   // as bright and as blue as the sky of the scene: the photo only says from where
	const upright = new Uint16Array(half.length);
	for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) {
		const value = half[y * w * 4 + x];
		upright[(h - 1 - y) * w * 4 + x] = x % 4 === 3 ? value : DataUtils.toHalfFloat(DataUtils.fromHalfFloat(value) * mean[x % 4]);
	}
	const sky = new DataTexture(upright, w, h);
	sky.type = HalfFloatType;
	sky.mapping = EquirectangularReflectionMapping;
	sky.magFilter = LinearFilter;
	sky.minFilter = LinearFilter;
	sky.needsUpdate = true;
	const baker = new PMREMGenerator(renderer);
	const target = baker.fromEquirectangular(sky);
	baker.dispose();
	sky.dispose();
	return target.texture;
};

const bytesOf = (text: string) => Uint8Array.from(atob(text), (each) => each.charCodeAt(0)).buffer;
const shapes = new Map<string, {geometry: BufferGeometry; material: MeshStandardMaterial}>();

/** A scanned thing in true size, standing on the ground, or null. `colour` only tints it. */
export const model = (kind: string, colour?: string) => {
	const known = MODELS[kind];
	if (!known) return null;
	const key = `${kind} ${colour}`;
	let made = shapes.get(key);
	if (!made) {
		const geometry = new BufferGeometry();
		geometry.setAttribute('position', new BufferAttribute(new Float32Array(bytesOf(known.at)), 3));
		geometry.setAttribute('normal', new BufferAttribute(new Int8Array(bytesOf(known.normal)), 3, true));
		geometry.setAttribute('uv', new BufferAttribute(new Float32Array(bytesOf(known.uv)), 2));
		geometry.setIndex(new BufferAttribute(new Uint32Array(bytesOf(known.faces)), 1));
		const picture = (part: string) => {
			if (!pictures.has(`${kind} ${part}`)) return null;
			const texture = textureOf(kind, part);
			texture.flipY = false;   // glTF counts pictures from the top
			return texture;
		};
		const holes = known.holes ? picture('holes') : null;
		made = {geometry, material: new MeshStandardMaterial({map: picture('map'), normalMap: picture('bump'), alphaMap: holes, alphaTest: holes ? 0.5 : 0, side: holes ? DoubleSide : 0, roughness: 0.75, color: colour ?? '#ffffff'})};
		shapes.set(key, made);
	}
	const mesh = new Mesh(made.geometry, made.material);
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	return mesh;
};
