// What stands in every place and can hide a person: read from the engine once, kept in library/furniture.json for the camera.
// node furniture.mjs <engine> <any short folder>    run it again after adding a place
import {cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {blank, loadStage} from './motion.mjs';
const [engine, folder] = process.argv.slice(2).map((each) => resolve(each));
const library = join(dirname(fileURLToPath(import.meta.url)), '../library');
const {resolveShort} = await import(pathToFileURL(join(engine, 'render/resolve.mjs')).href);
const {buildStage, three} = await loadStage(engine);
const out = {};
for (const [place] of Object.entries(JSON.parse(readFileSync(join(library, 'where.json'), 'utf8')).places)) {
	const file = join(library, 'places', `${place}.json`), own = existsSync(file), work = mkdtempSync(join(engine, 'furniture-'));   // a copy of the short, moved to this place
	let root;
	try {
		cpSync(folder, work, {recursive: true, filter: (from) => !from.includes('/renders')});
		mkdirSync(join(work, 'places'), {recursive: true});
		if (own) { const {builds, ...rest} = JSON.parse(readFileSync(file, 'utf8')); writeFileSync(join(work, 'places', `${place}.json`), JSON.stringify(rest)); }
		for (const name of readdirSync(join(work, 'scenes'))) { const path = join(work, 'scenes', name), scene = JSON.parse(readFileSync(path, 'utf8')); scene.place = own ? `../places/${place}.json` : place; writeFileSync(path, JSON.stringify(scene)); }
		const {plan} = resolveShort(work, {});
		const stage = buildStage(blank(), plan, {...plan.shots[0], builds: [], must_see: []}, plan.width, plan.height);
		stage.pose(0);
		const people = [...stage.world.actors.values()].map(({figure}) => figure.root);
		root = people[0].parent;
		for (const each of people) root.remove(each);
	} finally { rmSync(work, {recursive: true}); }
	const boxes = [];
	root.updateMatrixWorld(true);
	const add = (box) => {
		const {min, max} = box;
		if (max.y < 0.75 || min.y > 1.7 || max.x - min.x > 3 || max.z - min.z > 3) return;   // floors, ceilings and walls are not in the way
		const [x, z] = [(min.x + max.x) / 2, (min.z + max.z) / 2];
		if (Math.abs(x) < 7 && z > -4 && z < 9) boxes.push([x, z, Math.max(max.x - min.x, max.z - min.z) / 2, max.y].map((v) => Math.round(v * 100) / 100));
	};
	root.traverse((each) => {
		if (!each.isMesh || each.userData.flat || !each.visible) return;
		each.geometry.computeBoundingBox();
		if (each.isInstancedMesh) for (let i = 0; i < each.count; i++) { const m = new three.Matrix4(); each.getMatrixAt(i, m); add(each.geometry.boundingBox.clone().applyMatrix4(m.premultiply(each.matrixWorld))); }
		else add(each.geometry.boundingBox.clone().applyMatrix4(each.matrixWorld));
	});
	const cells = new Map();   // one entry for every 0.4 m: a chair is one thing, not nine sticks
	for (const [x, z, r, top] of boxes) { const key = `${Math.round(x / 0.4)} ${Math.round(z / 0.4)}`, was = cells.get(key); if (r > 0.07) cells.set(key, was ? [was[0], was[1], Math.max(was[2], r), Math.max(was[3], top)] : [x, z, r, top]); }
	boxes.splice(0, Infinity, ...cells.values());
	out[place] = boxes;
	console.log(place, boxes.length);
}
writeFileSync(join(library, 'furniture.json'), `${JSON.stringify(out).replaceAll('],"', '],\n"')}\n`);
