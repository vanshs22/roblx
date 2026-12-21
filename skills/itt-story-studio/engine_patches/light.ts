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
		sun: {colour: '#fff1dc', strength: 4.6},
		fill: 0.85,
		rim: {colour: '#dfeaff', strength: 1.1},
		fog: {colour: '#b9cfe2', near: 40, far: 260},
		exposure: 0.98,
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
		sun: {colour: '#ffb47c', strength: 4.4},
		fill: 1.05,
		rim: {colour: '#ffe9d8', strength: 2.0},
		fog: {colour: '#e89468', near: 24, far: 180},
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
		rim: {colour: '#7fa6ff', strength: 1.3},
		fog: {colour: '#24345f', near: 22, far: 160},
		exposure: 1.12,
		lamps: 1.6,
	},
};

export const FINISH = {
	blur: {scale: 1.05, radius: 9},
	bloom: {strength: 0.2, radius: 0.45, threshold: 2.2},
	shade: {radius: 0.32, strength: 1},
	grain: 0.012,
	vignette: 0.24,
	black: 0.028,
	saturation: 1.03,
	contrast: 1.46,
};
