import {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import type {Caption} from './plan';

const CAPTION_HEIGHT = 0.645;   // phone apps cover the bottom third and the right edge: on 1080x1920 words sit at y 1240, x 120 to 780
const CAPTION_MIDDLE = 450 / 1080;

const drawWord = (pen: CanvasRenderingContext2D, text: string, parts: {text: string; colour: string}[], width: number, height: number, at: number, big = 1, cinema = false) => {
	const fit = (size: number) => {
		pen.letterSpacing = `${size * 0.02}px`;
		pen.font = cinema ? `700 ${size * 0.82}px "Playfair Display", "Cormorant Garamond", Georgia, "DejaVu Serif", serif` : `900 ${size}px "Segoe UI Black", "Arial Black", "Inter", sans-serif`;
		return pen.measureText(text).width;
	};
	const wanted = (98 * big * width) / 1080;
	const size = wanted * Math.min(1, (width * 0.6) / fit(wanted));
	const long = fit(size);
	const x = width * CAPTION_MIDDLE;
	const y = height * at;
	pen.textAlign = 'center';
	pen.textBaseline = 'middle';
	pen.lineJoin = 'round';
	pen.lineCap = 'round';
	pen.strokeStyle = '#000000';
	pen.lineWidth = size * 0.27;
	if (cinema) {   // film subtitle: cream to gold, a soft shadow, no heavy outline
		const gold = pen.createLinearGradient(0, y - size * 0.45, 0, y + size * 0.4);
		gold.addColorStop(0, '#fffaf0');
		gold.addColorStop(1, '#f0c878');
		pen.save();
		pen.shadowColor = 'rgba(0,0,0,0.85)';
		pen.shadowBlur = size * 0.35;
		pen.shadowOffsetY = size * 0.06;
		pen.fillStyle = gold;
		pen.textAlign = 'center';
		pen.fillText(text, x, y);
		pen.fillText(text, x, y);
		pen.restore();
		return {top: Math.round(y - size * 0.55), bottom: Math.round(y + size * 0.6), left: Math.round(x - long / 2 - size * 0.15), right: Math.round(width - (x + long / 2 + size * 0.2)), small: size < wanted * 0.6};
	}
	pen.strokeText(text, x, y);
	pen.strokeText(text, x + size * 0.045, y + size * 0.06);
	pen.textAlign = 'left';
	let from = x - long / 2;
	parts.forEach((part) => {
		pen.fillStyle = part.colour;
		pen.fillText(part.text, from, y);
		from += pen.measureText(`${part.text} `).width;
	});
	return {top: Math.round(y - size * 0.55), bottom: Math.round(y + size * 0.6), left: Math.round(x - long / 2 - size * 0.15), right: Math.round(width - (x + long / 2 + size * 0.2)), small: size < wanted * 0.6};
};

export const Captions: React.FC<{at?: number; captions: Caption[]; t: number; width: number; height: number; measure: boolean}> = ({at = CAPTION_HEIGHT, captions, t, width, height, measure}) => {
	const canvas = useRef<HTMLCanvasElement>(null);
	const {text = '', colour = '#ffffff', parts, size, style} = captions.find((entry) => t >= entry.start && t < entry.end) ?? ({} as Partial<Caption>);
	useLayoutEffect(() => {
		const pen = canvas.current!.getContext('2d')!;
		pen.clearRect(0, 0, width, height);
		if (!text) return;
		const room = drawWord(pen, text, parts ?? [{text, colour}], width, height, at, size, style === 'cinematic');
		if (measure) console.debug(`KIT|${JSON.stringify({caption: text, at, ...room})}`);
	}, [text, parts, size, style, at, colour, width, height, measure]);
	return (
		<AbsoluteFill>
			<canvas ref={canvas} width={width} height={height} style={{width, height}} />
		</AbsoluteFill>
	);
};
