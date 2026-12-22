import {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import type {Caption} from './plan';

const CAPTION_HEIGHT = 0.77;

const drawWord = (pen: CanvasRenderingContext2D, text: string, width: number, height: number, colour: string, at: number) => {
	const fit = (size: number) => {
		pen.letterSpacing = `${size * 0.02}px`;
		pen.font = `800 ${size}px "Segoe UI Black", "Segoe UI", "Arial Black", sans-serif`;
		return pen.measureText(text).width;
	};
	const wanted = (92 * width) / 1080;
	const size = wanted * Math.min(1, (width * 0.86) / fit(wanted));
	const long = fit(size);
	const x = width / 2;
	const y = height * at;
	pen.textAlign = 'center';
	pen.textBaseline = 'middle';
	pen.lineJoin = 'round';
	pen.lineCap = 'round';
	pen.strokeStyle = '#000000';
	pen.lineWidth = size * 0.27;
	pen.strokeText(text, x, y);
	pen.strokeText(text, x + size * 0.045, y + size * 0.06);
	pen.strokeStyle = colour;
	pen.lineWidth = size * 0.02;
	pen.strokeText(text, x, y);
	pen.fillStyle = colour;
	pen.fillText(text, x, y);
	return {top: Math.round(y - size * 0.55), bottom: Math.round(y + size * 0.6), left: Math.round(x - long / 2 - size * 0.15), right: Math.round(width - (x + long / 2 + size * 0.2)), small: size < wanted * 0.6};
};

export const Captions: React.FC<{at?: number; captions: Caption[]; t: number; width: number; height: number; measure: boolean}> = ({at = CAPTION_HEIGHT, captions, t, width, height, measure}) => {
	const canvas = useRef<HTMLCanvasElement>(null);
	const {text = '', colour = '#ffffff'} = captions.find((entry) => t >= entry.start && t < entry.end) ?? {};
	useLayoutEffect(() => {
		const pen = canvas.current!.getContext('2d')!;
		pen.clearRect(0, 0, width, height);
		if (!text) return;
		const room = drawWord(pen, text, width, height, colour, at);
		if (measure) console.debug(`KIT|${JSON.stringify({caption: text, at, ...room})}`);
	}, [text, at, colour, width, height, measure]);
	return (
		<AbsoluteFill>
			<canvas ref={canvas} width={width} height={height} style={{width, height}} />
		</AbsoluteFill>
	);
};
