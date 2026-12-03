// Minimal canvas/Image stand-ins so the vendored avatar builder runs under node (tests, camera solver). Browser rendering never uses this.
const ctx = () => new Proxy(function () {}, { get: (_, k) => (k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)) }) : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : ctx()), set: () => true, apply: () => undefined });
if (typeof document === 'undefined') {
  globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx(), toDataURL: () => '' }) };
  globalThis.ImageData = class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  globalThis.Image = class { set src(v) { setTimeout(() => this.onerror && this.onerror(), 0); } };
}
