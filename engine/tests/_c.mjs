import * as THREE from 'three'; import { buildCharacter } from '../src/rig.js';
const c = buildCharacter({ id: 'a', height_m: 2.74, look: { top: { kind: 'tee', color: '#c41e2c' }, hair: { style: 'swept', color: '#3a2620' } } });
console.log('top', c.topOfHead().toFixed(3), 'u', c.u.toFixed(3)); c.apply({ pos: [0, 0, 0], rotY: 0, scale: 1, joints: {}, ik: { handL: { target: [0.5, 2.0, 1.5] } } });
console.log('hand', c.sockets.handL.getWorldPosition(new THREE.Vector3()).toArray().map(v => v.toFixed(2)));
