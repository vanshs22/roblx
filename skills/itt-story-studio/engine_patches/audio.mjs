import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

export const RATE = 48000;

const TOOLS = join(dirname(fileURLToPath(import.meta.url)), '..', 'render', 'node_modules', '@remotion', 'compositor-win32-x64-msvc');

export const ffmpeg = (args, name = 'ffmpeg') => {
	const program = process.platform === 'win32' ? join(TOOLS, `${name}.exe`) : name; // patch: system ffmpeg off Windows
	if (process.platform === 'win32' && !existsSync(program)) throw new Error('The kit is not set up yet. Run: node setup/check.mjs');
	const done = spawnSync(program, ['-hide_banner', ...args], {maxBuffer: 1 << 30, windowsHide: true, cwd: process.platform === 'win32' ? TOOLS : undefined});
	if (done.status !== 0) throw new Error(`${name} stopped: ${String(done.stderr).trim().split('\n').slice(-3).join(' ')}`);
	return done.stdout;
};

export const decode = (path, channels = 1) => {
	if (!existsSync(path)) throw new Error(`There is no sound file at ${path}.`);
	const raw = ffmpeg(['-v', 'error', '-i', path, '-vn', '-ac', String(channels), '-ar', String(RATE), '-f', 'wav', '-c:a', 'pcm_s16le', '-']);
	const body = raw.subarray(raw.indexOf('data', 12, 'latin1') + 8);
	const all = Float32Array.from({length: Math.floor(body.length / 2)}, (_, i) => body.readInt16LE(i * 2) / 32768);
	if (channels === 1) return [all];
	return Array.from({length: channels}, (_, c) => Float32Array.from({length: Math.floor(all.length / channels)}, (_, i) => all[i * channels + c]));
};

export const writeWav = (path, channels) => {
	const count = channels[0].length;
	const block = channels.length * 2;
	const out = Buffer.alloc(44 + count * block);
	out.write('RIFF', 0);
	out.writeUInt32LE(36 + count * block, 4);
	out.write('WAVEfmt ', 8);
	out.writeUInt32LE(16, 16);
	out.writeUInt16LE(1, 20);
	out.writeUInt16LE(channels.length, 22);
	out.writeUInt32LE(RATE, 24);
	out.writeUInt32LE(RATE * block, 28);
	out.writeUInt16LE(block, 32);
	out.writeUInt16LE(16, 34);
	out.write('data', 36);
	out.writeUInt32LE(count * block, 40);
	for (let i = 0; i < count; i++) for (let c = 0; c < channels.length; c++) out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, channels[c][i])) * 32767), 44 + i * block + c * 2);
	writeFileSync(path, out);
};

const biquad = (input, [b0, b1, b2, a1, a2]) => {
	const out = new Float32Array(input.length);
	let [x1, x2, y1, y2] = [0, 0, 0, 0];
	for (let i = 0; i < input.length; i++) {
		const y = b0 * input[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
		[x2, x1, y2, y1] = [x1, input[i], y1, y];
		out[i] = y;
	}
	return out;
};

const HEAD_SHELF = [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585];
const LOW_CUT = [1, -2, 1, -1.99004745483398, 0.99007225036621];

export const loudness = (channels) => {
	const heard = channels.map((channel) => biquad(biquad(channel, HEAD_SHELF), LOW_CUT));
	const size = Math.round(RATE * 0.4);
	const powers = [];
	for (let start = 0; start + size <= heard[0].length; start += size / 4) {
		let sum = 0;
		for (const channel of heard) for (let i = start; i < start + size; i++) sum += channel[i] * channel[i];
		powers.push((sum / size) * (channels.length === 1 ? 2 : 1));
	}
	const level = (list) => -0.691 + 10 * Math.log10(list.reduce((sum, v) => sum + v, 0) / Math.max(1, list.length) + 1e-12);
	const loud = powers.filter((power) => level([power]) > -70);
	const gate = level(loud) - 10;
	return level(loud.filter((power) => level([power]) > gate));
};

export const gainOf = (decibels) => 10 ** (decibels / 20);
export const peakOf = (channels) => channels.reduce((top, channel) => channel.reduce((most, v) => Math.max(most, Math.abs(v)), top), 0);

const BETWEEN = 4;
const REACH = 16;
const sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
const blackman = (x) => 0.42 + 0.5 * Math.cos((Math.PI * x) / REACH) + 0.08 * Math.cos((2 * Math.PI * x) / REACH);
const BETWEEN_TAPS = Array.from({length: BETWEEN - 1}, (_, step) => {
	const taps = Array.from({length: 2 * REACH}, (_, k) => {
		const x = (step + 1) / BETWEEN - (k - REACH + 1);
		return sinc(x) * blackman(x);
	});
	const sum = taps.reduce((total, v) => total + v, 0);
	return Float64Array.from(taps, (v) => v / sum);
});

const ENCODER_NAMES = /Lav[cf]\d+\.\d+\.\d+|x264 - core|libx264|encoder=/g;

export const encoderNamesIn = (path) => [...new Set(readFileSync(path).toString('latin1').match(ENCODER_NAMES) ?? [])];

export const truePeakOf = (channels) => {
	let top = peakOf(channels);
	for (const channel of channels) {
		for (let n = REACH - 1; n + REACH < channel.length; n++) {
			for (const taps of BETWEEN_TAPS) {
				let v = 0;
				for (let k = 0; k < taps.length; k++) v += taps[k] * channel[n - REACH + 1 + k];
				if (Math.abs(v) > top) top = Math.abs(v);
			}
		}
	}
	return top;
};

export const limit = (channels, ceiling) => {
	const count = channels[0].length;
	const ahead = Math.round(RATE * 0.004);
	const release = Math.exp(-1 / (RATE * 0.09));
	const need = new Float32Array(count).fill(1);
	for (let i = 0; i < count; i++) {
		const top = Math.max(...channels.map((channel) => Math.abs(channel[i])));
		if (top <= ceiling) continue;
		for (let k = Math.max(0, i - ahead); k <= i; k++) need[k] = Math.min(need[k], ceiling / top);
	}
	let gain = 1;
	for (let i = 0; i < count; i++) {
		gain = need[i] < gain ? Math.max(need[i], gain - (gain - need[i]) * 0.06) : 1 - (1 - gain) * release;
		const safe = Math.min(gain, need[i] + 0.02);
		for (const channel of channels) channel[i] = Math.max(-ceiling, Math.min(ceiling, channel[i] * safe));
	}
	return channels;
};
