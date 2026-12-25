import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mixShort, soundLine} from '../sound/mix.mjs';
import {BED_NAMES, SOUND_NAMES} from '../sound/synth.mjs';
import {writeReport} from './report.mjs';
import {placeNames, resolveBuildsAlone, resolveShort, timingTable} from './resolve.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BROWSER = process.env.BROWSER ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const SOURCE = join(HERE, 'src');
const BUNDLES = join(tmpdir(), 'block-shorts-bundles', createHash('sha256').update(HERE).digest('hex').slice(0, 16));

const USAGE = `node short.mjs <short folder> --name <new name> [what to draw]
  --stills 0.5 2.0      pictures at these seconds
  --draft               the whole Short, small and quick (the default)
  --full                the whole Short at 1080 by 1920
  --final               with --full: no clock on the picture
  --shots line run      only these shots
  --cast                every figure from the front, side, back and close
  --faces ana ben       every face on these figures, with the eye check
  --things bell sign    these things on a sheet, or every thing with --things alone
  --builds dog car      these builds from your builds folder, from every side and moving, with their checks
  --moves ana           the end of every move on one figure, with the body check
  --strip run ana head  a sheet of one figure's head or body through a shot, with --every 2 for every 2nd frame
node short.mjs --names  every name the files can use`;

const LISTS = ['--stills', '--shots', '--strip', '--faces', '--things', '--builds'];
const VALUES = ['--name', '--moves', '--every', '--out', '--concurrency'];
const FLAGS = ['--draft', '--full', '--hd', '--final', '--cast', '--names'];

const readArguments = (list) => {
	const options = {};
	const rest = [...list];
	if (rest[0] && !rest[0].startsWith('--')) options.folder = rest.shift();
	while (rest.length) {
		const flag = rest.shift();
		const key = flag.slice(2);
		if (FLAGS.includes(flag)) options[key] = true;
		else if (VALUES.includes(flag)) options[key] = rest.shift();
		else if (LISTS.includes(flag)) {
			options[key] = [];
			while (rest.length && !rest[0].startsWith('--')) options[key].push(rest.shift());
		} else throw new Error(`Unknown option ${flag}\n${USAGE}`);
	}
	if (!options.folder && !options.names) throw new Error(USAGE);
	return options;
};

const filesUnder = (folder) =>
	readdirSync(folder)
		.sort()
		.flatMap((name) => {
			const path = join(folder, name);
			return statSync(path).isDirectory() ? filesUnder(path) : [path];
		});

const bundled = async () => {
	const hash = createHash('sha256');
	for (const path of filesUnder(SOURCE)) hash.update(path).update(readFileSync(path));
	const folder = join(BUNDLES, hash.digest('hex').slice(0, 16));
	if (existsSync(join(folder, 'done'))) return folder;
	const {bundle} = await import('@remotion/bundler');
	const empty = join(BUNDLES, 'empty');
	mkdirSync(empty, {recursive: true});
	await bundle({entryPoint: join(SOURCE, 'index.ts'), outDir: folder, enableCaching: false, publicDir: empty});
	writeFileSync(join(folder, 'done'), '');
	for (const old of readdirSync(BUNDLES)) {
		const path = join(BUNDLES, old);
		if (/^[a-f0-9]{16}$/.test(old) && path !== folder && Date.now() - statSync(path).mtimeMs > 3600_000) rmSync(path, {recursive: true, force: true});
	}
	return folder;
};

const hideMeasurements = (stream) => {
	const write = stream.write.bind(stream);
	stream.write = (chunk, ...rest) => (String(chunk).includes('KIT|') ? true : write(chunk, ...rest));
};

const refuseDownload = () => {
	throw new Error('The renderer tried to download a browser. Run the setup check instead.');
};

const sheetFor = (options, plan) => {
	if (options.cast) {
		const who = Object.keys(plan.cast);
		return {sheet: {kind: 'cast', who}, size: [1920, 620 * who.length]};
	}
	if (options.strip) {
		const [shotName, who, part = 'head'] = options.strip;
		const shot = plan.shots.find((entry) => entry.name === shotName);
		if (!shot || !(plan.cast[who] || shot.builds.some(({name}) => name === who))) throw new Error(`--strip needs a shot (${plan.shots.map((entry) => entry.name).join(', ')}) and one of its figures or builds.`);
		const step = Number(options.every ?? 4) / 60;
		const times = Array.from({length: Math.floor((shot.to - shot.from) / step)}, (_, i) => i * step);
		return {sheet: {kind: 'strip', shot: shotName, who, part, times}, size: [2000, Math.ceil(times.length / 10) * 200]};
	}
	return null;
};

const pickShots = (plan, wanted) => {
	if (!wanted) return [0, plan.frames - 1];
	const chosen = plan.shots.filter((shot) => wanted.includes(shot.name));
	if (chosen.length !== wanted.length) throw new Error(`The shots are ${plan.shots.map((shot) => shot.name).join(', ')}.`);
	return [Math.round(Math.min(...chosen.map((shot) => shot.from)) * plan.fps), Math.round(Math.max(...chosen.map((shot) => shot.to)) * plan.fps) - 1];
};

const openKit = async () => {
	if (!existsSync(BROWSER)) throw new Error('The kit is not set up yet. Run: node setup/check.mjs');
	[process.stdout, process.stderr].forEach(hideMeasurements);
	const serveUrl = await bundled();
	const renderer = await import('@remotion/renderer');
	const chromiumOptions = {gl: process.env.GL ?? 'angle'};
	const chromeMode = process.env.CHROME_MODE;   // 'chrome-for-testing' lets Chrome use an NVIDIA GPU on Linux (tools/colab_job.py)
	const browser = await renderer.openBrowser('chrome', {browserExecutable: BROWSER, chromiumOptions, chromeMode, logLevel: 'error'});
	const logs = [];
	const onBrowserLog = ({text}) => {
		const at = text.indexOf('KIT|');
		if (at >= 0) logs.push(JSON.parse(text.slice(at + 4)));
		else if (/rror/.test(text)) console.log(`browser: ${text.slice(0, 600)}`);
	};
	const shared = {serveUrl, puppeteerInstance: browser, browserExecutable: BROWSER, chromiumOptions, chromeMode, onBrowserDownload: refuseDownload, onBrowserLog, timeoutInMilliseconds: 600_000, logLevel: 'error'};
	const compose = (plan) => renderer.selectComposition({...shared, id: 'Short', inputProps: plan});
	const close = () => (browser.connection?.send ? browser.connection.send('Browser.close') : browser.close({silent: true}));
	return {renderer, shared, logs, compose, close};
};

const EMPTY = {name: 'names', fps: 30, width: 64, height: 64, frames: 1, fine: false, preview: '', cast: {}, builds: {}, faces: {}, captions: [], shots: [], measure: false, every_picture: false};

const namesIn = async (kit) => {
	await kit.compose({...EMPTY, sheet: {kind: 'names'}});
	return kit.logs.find((log) => log.names).names;
};

const main = async () => {
	const options = readArguments(process.argv.slice(2));
	if (options.names) {
		const kit = await openKit();
		const names = await namesIn(kit);
		names.face = [...names.face.filter((name) => !name.startsWith('talk-')), 'talk'];
		for (const [kind, list] of Object.entries({place: placeNames(), ...names, sound: SOUND_NAMES, ambience: BED_NAMES})) console.log(`${kind}: ${list.join(', ')}`);
		await kit.close();
		return 0;
	}
	const folder = resolve(options.folder);
	const buildsAlone = options.builds && !existsSync(join(folder, 'short.json'));
	const {plan, unposed} = buildsAlone ? resolveBuildsAlone(folder) : resolveShort(folder, {quality: options.full || options.stills ? 'full' : options.hd ? 'hd' : 'draft', final: Boolean(options.final), stills: Boolean(options.stills)});
	if (!options.name) throw new Error(`Give this render a new name with --name.\n${USAGE}`);
	const out = resolve(options.out ?? join(folder, 'renders'));
	mkdirSync(out, {recursive: true});
	const file = (ending) => join(out, `${options.name}${ending}`);
	const escaped = options.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const ours = new RegExp(`^${escaped}(\\.mp4|-(silent\\.mp4|checks\\.md|plan\\.json|tracks\\.json|timing\\.md|sheet\\.png|mix\\.wav|sound\\.json|[0-9.]+s\\.png))$`);
	if (readdirSync(out).some((name) => ours.test(name))) throw new Error(`There is already a render called "${options.name}". Choose a new --name; the old one was kept.`);
	const kit = await openKit();
	const {renderStill, renderMedia} = kit.renderer;
	const still = async (props, frame, output) => {
		const composition = await kit.compose(props);
		await renderStill({...kit.shared, composition, inputProps: props, frame, output, overwrite: false});
		console.log(`picture ${output}`);
	};
	let made = sheetFor(options, plan);
	if (options.things) {
		const all = (await namesIn(kit)).thing;
		const unknown = options.things.filter((thing) => !all.includes(thing));
		if (unknown.length) throw new Error(`There is no thing called ${unknown.join(', ')}. Choose from ${all.join(', ')}.`);
		const things = options.things.length ? options.things : all;
		made = {sheet: {kind: 'things', things}, size: [2000, Math.ceil(things.length / 8) * 250]};
	}
	if (options.builds) {
		const known = Object.keys(plan.builds);
		const wanted = options.builds.length ? options.builds : known;
		const unknown = wanted.filter((name) => !plan.builds[name]);
		if (!known.length) throw new Error('There are no builds yet. Put one in the Short\'s "builds" folder, such as builds/dog.json.');
		if (unknown.length) throw new Error(`There is no build called ${unknown.join(', ')}. The builds are ${known.join(', ')}.`);
		made = {sheet: {kind: 'builds', builds: wanted}, size: [2520, 520 * wanted.length]};
	}
	if (options.moves) {
		if (!plan.cast[options.moves]) throw new Error(`--moves needs one of ${Object.keys(plan.cast).join(', ')}.`);
		const moves = (await namesIn(kit)).move;
		made = {sheet: {kind: 'moves', who: options.moves, moves}, size: [2000, Math.ceil((moves.length * 2) / 8) * 300]};
	}
	if (options.faces) {
		const faces = [...(await namesIn(kit)).face, ...Object.keys(plan.faces)];
		const who = options.faces;
		if (!who.length || who.some((name) => !plan.cast[name] && !plan.builds[name])) throw new Error(`--faces needs one or more of ${[...Object.keys(plan.cast), ...Object.keys(plan.builds)].join(', ')}.`);
		made = {sheet: {kind: 'faces', who, faces}, size: [2100, Math.ceil(faces.length / 6) * 350 * who.length]};
	}
	if (made) {
		await still({...plan, sheet: made.sheet, width: made.size[0], height: made.size[1], frames: 1}, 0, file('-sheet.png'));
		await kit.close();
		const faults = [...new Set(kit.logs.flatMap((log) => log.faults ?? []))];
		console.log(faults.length ? `Faults:\n${faults.map((line) => `- ${line}`).join('\n')}` : 'No faults found on the sheet.');
		return faults.length ? 3 : 0;
	}
	const savePlan = (from) => {
		for (const shot of plan.shots) Object.assign(shot, kit.logs.findLast((log) => log.shot === shot.name && log.steps) ?? {}, {shot: undefined, bodies: undefined, reaches: undefined, mouths: undefined});
		writeFileSync(file('-plan.json'), JSON.stringify({...plan, drawn_from: from}, null, 1));
	};
	writeFileSync(file('-timing.md'), timingTable(plan));
	let mixed = null;
	if (options.stills) {
		for (const second of options.stills.map(Number)) await still(plan, Math.min(plan.frames - 1, Math.round(second * plan.fps)), file(`-${second.toFixed(2)}s.png`));
		savePlan(0);
	} else {
		const composition = await kit.compose(plan);
		const range = pickShots(plan, options.shots);
		const started = Date.now();
		await renderMedia({...kit.shared, composition, inputProps: plan, codec: 'h264', crf: options.full ? 15 : 19, imageFormat: 'jpeg', jpegQuality: 96, outputLocation: file('-silent.mp4'), frameRange: range, concurrency: Number(options.concurrency ?? 1), overwrite: false, muted: true});
		const spent = (Date.now() - started) / 1000;
		const count = range[1] - range[0] + 1;
		const from = range[0] / plan.fps;
		savePlan(from);
		mixed = mixShort({folder, plan, silent: file('-silent.mp4'), out: file('.mp4'), from});
		console.log(`video ${file('.mp4')}`);
		console.log(soundLine(mixed));
		const building = kit.logs.reduce((sum, log) => sum + (log.built ? log.seconds : 0), 0);
		console.log(`${Math.round(building)} of the seconds went into building the places`);
		console.log(`${count} frames in ${Math.round(spent)} seconds, ${(spent / count).toFixed(2)} a frame, ${(spent / (count / plan.fps)).toFixed(1)} per second of video`);
	}
	const tracks = kit.logs.filter((log) => log.frame !== undefined).map(({shot, frame, figures}) => ({shot, frame, figures: figures.map(({who, head, body, front, tipped, underChin}) => ({who, head, body, front, tipped, underChin}))}));
	writeFileSync(file('-tracks.json'), JSON.stringify({fps: plan.fps, width: plan.width, height: plan.height, tracks}));
	const {text, faults} = writeReport(plan, unposed, kit.logs, mixed);
	writeFileSync(file('-checks.md'), text);
	console.log(text.trim());
	await kit.close();
	return faults.length ? 3 : 0;
};

const plainer = (error) => {
	const text = String(error.message ?? error);
	const names = /NAMES\|([\s\S]*?)\|NAMES/.exec(text);
	return names ? names[1] : text;
};

main()
	.then((code) => process.exit(code))
	.catch((error) => {
		console.error(plainer(error));
		process.exit(1);
	});
