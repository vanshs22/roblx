import type {SkyLook} from './sky';

export type TimeOfDay = {
	sky: SkyLook;
	sun: {colour: string; strength: number};
	fill: number;
	rim: {colour: string; strength: number};
	fog: {colour: string; near: number; far: number};
	exposure: number;
	lamps: number;
};

const DAY_SKY: SkyLook = {
	sun: [0.62, 0.78, 0.5],
	zenith: '#1655b0',
	horizon: '#6fa6dd',
	haze: '#bcd3e6',
	sunColour: '#fff0d8',
	cloudLit: '#fffaf2',
	cloudShade: '#a3b1c9',
	clouds: 16,
	wisps: 0.7,
	disc: 0,
	glow: 0.22,
	stars: 0,
	ground: '#8f7556',
};

export const TIMES: Record<string, TimeOfDay> = {
	noon: {
		sky: DAY_SKY,
		sun: {colour: '#fff1dc', strength: 5},
		fill: 0.85,
		rim: {colour: '#dfeaff', strength: 1.1},
		fog: {colour: '#b9cfe2', near: 40, far: 260},
		exposure: 1.12,
		lamps: 0,
	},
	morning: {
		sky: {...DAY_SKY, sun: [-0.8, 0.42, 0.55], zenith: '#2f6bbb', horizon: '#a9c6df', haze: '#e9dcc8', sunColour: '#ffe2b0', cloudLit: '#fff3df', cloudShade: '#a9b0c6', glow: 0.4},
		sun: {colour: '#ffe6c2', strength: 5.2},
		fill: 0.95,
		rim: {colour: '#bfd8ff', strength: 1.2},
		fog: {colour: '#dcd7cc', near: 30, far: 220},
		exposure: 1,
		lamps: 0,
	},
	golden: {
		sky: {...DAY_SKY, sun: [0.85, 0.36, 0.42], zenith: '#2a62ab', horizon: '#d9c3a4', haze: '#f1d9b4', sunColour: '#ffd29a', cloudLit: '#fff0d8', cloudShade: '#9a93ad', glow: 0.6, ground: '#9a7448'},
		sun: {colour: '#ffe8cc', strength: 5},
		fill: 1.05,
		rim: {colour: '#ffc890', strength: 1.6},
		fog: {colour: '#e2cfb4', near: 30, far: 220},
		exposure: 0.98,
		lamps: 0.4,
	},
	sunset: {
		sky: {...DAY_SKY, sun: [0.25, 0.13, -0.96], zenith: '#5a4a86', horizon: '#f08a55', haze: '#ffb27c', sunColour: '#ffb070', cloudLit: '#ffd2ae', cloudShade: '#9c6688', disc: 3, glow: 0.7, ground: '#6b4a48', wisps: 0.9},
		sun: {colour: '#ffc79a', strength: 4.6},
		fill: 1.05,
		rim: {colour: '#ffe9d8', strength: 2.0},
		fog: {colour: '#c9909a', near: 26, far: 200},
		exposure: 1,
		lamps: 1,
	},
	overcast: {
		sky: {...DAY_SKY, sun: [0.3, 0.85, 0.45], zenith: '#5f7389', horizon: '#93a2b1', haze: '#aeb9c2', sunColour: '#e8edf2', cloudLit: '#c9d1d9', cloudShade: '#64707f', clouds: 24, wisps: 1, glow: 0.1, ground: '#5f6266'},
		sun: {colour: '#eef3fa', strength: 3.5},
		fill: 0.85,
		rim: {colour: '#dfe9f5', strength: 1.1},
		fog: {colour: '#93a0ad', near: 18, far: 150},
		exposure: 1.02,
		lamps: 0.7,
	},
	night: {
		sky: {...DAY_SKY, sun: [-0.5, 0.62, 0.45], zenith: '#0a1230', horizon: '#22386e', haze: '#31477c', sunColour: '#b8ccff', cloudLit: '#5a6a9c', cloudShade: '#1c2750', clouds: 10, wisps: 0.3, glow: 0.12, stars: 1.4, ground: '#1b2036'},
		sun: {colour: '#b9caff', strength: 2.5},
		fill: 1.15,
		rim: {colour: '#8fb4ff', strength: 2.1},
		fog: {colour: '#24345f', near: 22, far: 160},
		exposure: 0.82,
		lamps: 1.25,
	},
};

// The air and the colour gradient of each light. mist: how thick, low: how high it lies (m), beams: sunbeams, dust: motes, slats: window beams in a room.
// shade and light tint the dark and the bright parts (1 = as it is); top darkens the upper edge, so that the eye goes down to the people.
export type Air = {mist: number; low: number; colour: string; beams: number; beam: string; dust: number; slats?: number; shade: [number, number, number]; light: [number, number, number]; top: number};

export const AIR: Record<string, Air> = {
	noon: {mist: 0.006, low: 5, colour: '#b7cfe6', beams: 0.35, beam: '#ffe9c4', dust: 60, shade: [0.93, 0.98, 1.1], light: [1.03, 1.01, 0.96], top: 0.1},
	morning: {mist: 0.022, low: 3.2, colour: '#d9dbe0', beams: 1.0, beam: '#ffdfae', dust: 110, shade: [0.92, 0.98, 1.12], light: [1.05, 1.01, 0.93], top: 0.1},
	golden: {mist: 0.018, low: 3.6, colour: '#e8c9a0', beams: 1.15, beam: '#ffc884', dust: 140, shade: [0.94, 0.95, 1.12], light: [1.07, 1.01, 0.9], top: 0.14},
	sunset: {mist: 0.014, low: 3, colour: '#b58aa6', beams: 1.1, beam: '#ffb27c', dust: 120, shade: [0.88, 0.93, 1.22], light: [1.04, 1.01, 0.96], top: 0.18},
	overcast: {mist: 0.035, low: 5, colour: '#97a5b3', beams: 0.05, beam: '#e6eef6', dust: 30, shade: [0.92, 1, 1.08], light: [0.99, 1.01, 1.02], top: 0.16},
	night: {mist: 0.03, low: 2.4, colour: '#2c4378', beams: 0.4, beam: '#9db8ff', dust: 40, shade: [0.86, 0.96, 1.2], light: [1.07, 1.01, 0.92], top: 0.2},
	room: {mist: 0, low: 3, colour: '#d9cfc0', beams: 0.55, beam: '#ffe8c0', dust: 120, slats: 34, shade: [0.95, 0.97, 1.08], light: [1.04, 1.01, 0.95], top: 0.14},
	dark_room: {mist: 0.02, low: 1.6, colour: '#26355f', beams: 0.7, beam: '#8fadff', dust: 90, slats: 34, shade: [0.84, 0.95, 1.22], light: [1.08, 1.02, 0.9], top: 0.22},
};

export const FINISH = {
	blur: {scale: 1.05, radius: 9},
	bloom: {strength: 0.2, radius: 0.45, threshold: 2.2},
	shade: {radius: 0.5, strength: 1},
	grain: 0.012,
	vignette: 0.24,
	black: 0.028,
	saturation: 1.03,
	contrast: 1.46,
};
