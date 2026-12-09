// Writes the newer sets (schoolyard, playground, home_in, classroom) into sets/. Edit here, run `node tools/gen_sets.mjs`, then check with tools/lookdev.sh.
// "tags" and "vocab" tell the C5 literal critic which story words this place can honestly show.
import fs from 'node:fs';
const out = new URL('../sets/', import.meta.url).pathname, W = (n, o) => fs.writeFileSync(out + n + '.json', JSON.stringify(o, null, 1));
const tree = (x, z, h = 7, pine) => ({ kind: 'tree', at: [x, z], h, ...(pine ? { pine: true } : {}) }), lamp = (x, z) => ({ kind: 'lamp', at: [x, z] }), bench = (x, z, r = 0) => ({ kind: 'bench', at: [x, z], rotY: r });
const ground = (rect, tex, tint, tile = 6) => ({ kind: 'ground', tex, rect, tile, ...(tint ? { tint } : {}) });
const anywhere = (b, y = [0.4, 40]) => ({ name: 'anywhere', box: b, y });

W('schoolyard', { seed: 11, mood: 'day', tags: ['school', 'schoolyard', 'basketball', 'court', 'clocktower', 'clock tower', 'yard', 'outdoors'], vocab: ['school', 'yard', 'court', 'basketball', 'hoop', 'clock tower', 'fence', 'bench', 'tree'],
  pieces: [{ kind: 'skyline', hills: true, trees: 150, city: { n: 50, arc: [3.7, 5.6] }, seed: 4 }, ground([-90, -90, 90, 90], 'tex_grass', 10470010, 6),
    { kind: 'grass', rect: [-50, -14, 50, 40], count: 12000, seed: 3, avoid: [[-34, -16, 32, 13]] }, ground([-34, -9, 32, 13], 'tex_concrete', 0xd8d4cc, 5),
    { kind: 'court', rect: [-24, -4, -4, 10], color: 0x2f6f9f, key: 0xd1493f }, { kind: 'chainfence', from: [-25, -5], to: [-3, -5] }, { kind: 'chainfence', from: [-25, 11], to: [-3, 11] }, { kind: 'chainfence', from: [-25, -5], to: [-25, 11] }, { kind: 'chainfence', from: [-3, -5], to: [-3, 11] },
    { kind: 'school', at: [9, -17], w: 26, d: 9, h: 7, sign: 'ELM STREET SCHOOL', id: 'school' }, { kind: 'clocktower', at: [-28, -14], h: 15, time: [8, 0], id: 'clocktower' },
    { kind: 'hedge', at: [-2, -11.2], len: 6 }, { kind: 'hedge', at: [20, -11.2], len: 6 }, { kind: 'flowers', at: [-6, -11.8] }, { kind: 'flowers', at: [24, -11.8] },
    tree(-36, 4), tree(36, -2, 8), tree(30, 16, 6), tree(-12, 20, 7), tree(-40, 22, 8, true), tree(42, 26, 9, true), tree(0, 30, 8), bench(6, 8, 3.14), bench(14, 8, 3.14), bench(-30, 6, 1.57), lamp(0, 4), lamp(20, 4), lamp(-30, 12),
    { kind: 'bush', at: [-1, -10], r: 0.9 }, { kind: 'bush', at: [18, -10], r: 0.9 }, { kind: 'bin', at: [10, 11] }, { kind: 'parksign', at: [-30, 11], text: 'SCHOOL' }, { kind: 'schoolgate', at: [22, 12], w: 4.2, id: 'gate' }],
  marks: { court_mid: [-14, 3, 0], hoop_w: [-20, 3, 1.57], hoop_e: [-8, 3, -1.57], school_steps: [9, -10.2, 0], tower_foot: [-28, -8, 0], yard: [8, 4, 0], bench_a: [6, 7.2, 0], gate: [22, 10.2, 3.14], fence_line: [-14, 9.4, 3.14] },
  lanes: [{ name: 'court_side', box: [-26, 12, -2, 30], y: [0.6, 3] }, { name: 'yard', box: [-30, 6, 30, 26], y: [0.5, 6] }, anywhere([-70, -9, 70, 50], [0.4, 40])] });

W('playground', { seed: 12, mood: 'day', tags: ['park', 'playground', 'swings', 'slide', 'sandbox', 'outdoors', 'bench'], vocab: ['park', 'playground', 'swing', 'slide', 'sandbox', 'bench', 'tree', 'grass'],
  pieces: [{ kind: 'skyline', hills: true, trees: 170, city: { n: 40, arc: [0.3, 1.6] }, seed: 6 }, ground([-90, -90, 90, 90], 'tex_grass', 10470010, 6), { kind: 'grass', rect: [-45, -30, 45, 32], count: 14000, seed: 5, avoid: [[-14, -10, 14, 8]] },
    ground([-14, -10, 14, 8], 'tex_cobble', 0xe0cfa8, 5), { kind: 'parkpath', pts: [[-40, 14], [-20, 11], [0, 12], [20, 14], [40, 18]], w: 2.6 },
    { kind: 'swing', at: [-8, -4], id: 'swings' }, { kind: 'slide', at: [4, -4], rotY: 0, id: 'slide' }, { kind: 'sandbox', at: [-1, 4], s: 3.4 }, { kind: 'fence', from: [-16, -10], to: [16, -10] }, { kind: 'fence', from: [-16, -10], to: [-16, 8] }, { kind: 'fence', from: [16, -10], to: [16, 8] },
    bench(-10, 9, 3.14), bench(8, 9, 3.14), bench(24, 12, 3.14), lamp(-18, 10), lamp(18, 10), lamp(0, 14), tree(-22, -6), tree(24, -8, 8), tree(-30, 8, 9), tree(32, 4, 7), tree(-20, 24, 8), tree(14, 26, 7), tree(40, -16, 9, true), tree(-42, -12, 9, true),
    { kind: 'bush', at: [-17, 11], r: 1 }, { kind: 'bush', at: [17, 11], r: 1 }, { kind: 'flowers', at: [-13, 11.5] }, { kind: 'picnic', at: [28, 2] }, { kind: 'bin', at: [-6, 10] }, { kind: 'parksign', at: [-24, 12], text: 'PLAY' }],
  marks: { swings: [-8, -1.5, 0], slide_foot: [4.2, -1.2, 0], sandbox: [-1, 7, 3.14], bench_a: [-10, 8.2, 0], path: [0, 12, 0], gate: [-16, 9, 3.14] },
  lanes: [{ name: 'front', box: [-20, 12, 20, 30], y: [0.5, 5] }, anywhere([-70, -8, 70, 50], [0.4, 40])] });

// The room's back wall stays at -size[1]/2; its front wall is at z = front, so the floor and side walls reach the far end of the camera lanes (no black void under wides).
const room = (n, size, extra, marks, lanes, tags, vocab, front = size[1] / 2) => { const back = size[1] / 2; return W(n, { seed: 13, mood: 'interior', tags, vocab, pieces: [{ kind: 'room', size: [size[0], back + front, size[2]], at: [0, (front - back) / 2], door: marks.door[0] }, ...extra], marks, lanes }); };
room('home_in', [12, 9, 3.2], [{ kind: 'rug', at: [0, -0.3], size: [4.6, 3], color: 0x2f6a8f, inner: 0xb9a57a }, { kind: 'sofa', at: [-1.6, -3.7], w: 2.6, color: 0xb5483a, id: 'sofa' }, { kind: 'tv', at: [5.6, -1.2], rotY: -1.5708, id: 'tv' }, { kind: 'table', at: [0.6, 0.4], size: [1.4, 0.9] },
  { kind: 'window', at: [3.2, -4.38], size: [2.4, 1.6], y: 1.9 }, { kind: 'picture', at: [-1.6, -4.38], size: [1.3, 0.9], y: 2.0 }, { kind: 'bookshelf', at: [-5.7, -1.2], rotY: 1.5708, size: [2.2] }, { kind: 'floorlamp', at: [-4, -3.9] }, { kind: 'plant', at: [5.2, -3.8] }, { kind: 'hanglamp', at: [0.6, 0.4], y: 2.7 }, { kind: 'wallclock', at: [-3.6, -4.38], y: 2.5, time: [8, 0], id: 'clock' }],
  { sofa_front: [-1.6, -1.9, 0], rug: [0, 0.8, 0], tv_front: [3.8, -1.2, 1.57], window: [3.2, -3.2, 0], door: [4.5, 3.6, 3.14], shelf: [-4.6, -1.2, -1.57] },
  [{ name: 'room', box: [-5.6, -3.9, 5.6, 9.5], y: [0.8, 2.7] }],
  ['home', 'living room', 'house', 'indoors', 'room', 'sofa', 'tv'], ['living room', 'home', 'sofa', 'tv', 'window', 'lamp', 'bookshelf', 'room'], 9);
const desks = []; for (const z of [-0.8, 0.9, 2.6]) for (const x of [-3.9, -1.3, 1.3, 3.9]) desks.push({ kind: 'desk', at: [x, z], id: `desk_${desks.length}` });
room('classroom', [13, 9.5, 3.4], [{ kind: 'blackboard', at: [0, -4.62], size: [5.4, 1.5], y: 1.75, text: 'TODAY', id: 'board' }, { kind: 'wallclock', at: [-4, -4.62], y: 2.7, time: [8, 0], id: 'clock' }, { kind: 'desk', at: [-4.6, -3.2], id: 'teacher_desk' }, ...desks,
  { kind: 'window', at: [-6.35, -1.2], rotY: 1.5708, size: [2, 1.5], y: 1.9 }, { kind: 'window', at: [-6.35, 2.2], rotY: 1.5708, size: [2, 1.5], y: 1.9 }, { kind: 'bookshelf', at: [6.1, -2.2], rotY: -1.5708, size: [2.4] }, { kind: 'plant', at: [5.6, -4.1] }, { kind: 'picture', at: [3.6, -4.62], size: [1.2, 0.8], y: 2.2 }, { kind: 'hanglamp', at: [-2, 0.5], y: 2.9 }, { kind: 'hanglamp', at: [2.4, 0.5], y: 2.9 }],
  { board: [0, -3.2, 0], aisle: [0, 4.0, 0], teacher: [-3.4, -2.6, 0], door: [5, 9.8, 3.14], window: [-5.2, 0.5, -1.57], back_row: [0, 3.6, 3.14] },
  [{ name: 'room', box: [-6, -4.1, 6, 10.5], y: [0.8, 2.8] }],
  ['school', 'classroom', 'indoors', 'room', 'desk', 'blackboard'], ['classroom', 'school', 'desk', 'blackboard', 'board', 'teacher', 'window'], 10.3);

// library: books on three walls, a circulation desk with space behind it for the librarian, two reading tables.
const shelves = [[-3.9, -4.25, 0], [-1.3, -4.25, 0], [1.3, -4.25, 0], [3.9, -4.25, 0], [-5.75, -1.0, 1.5708], [-5.75, 1.8, 1.5708], [5.75, -1.0, -1.5708], [5.75, 1.8, -1.5708]].map(([x, z, r], i) => ({ kind: 'bookshelf', at: [x, z], rotY: r, size: [2.4], h: 2.6, id: `stack_${i}` }));
room('library', [12, 9, 3.4], [...shelves, { kind: 'rug', at: [0, 2.8], size: [6, 3.2], color: 0x6a2f3a, inner: 0xb9a57a }, { kind: 'counter', at: [0, -1.8], size: [3.2, 0.9], id: 'desk' }, { kind: 'table', at: [-2.8, 1.8], size: [2.0, 1.1], id: 'table_a' }, { kind: 'table', at: [2.8, 1.8], size: [2.0, 1.1], id: 'table_b' },
  { kind: 'floorlamp', at: [-5.0, -3.6] }, { kind: 'floorlamp', at: [5.0, -3.6] }, { kind: 'plant', at: [5.0, 4.0] }, { kind: 'wallclock', at: [0, -4.38], y: 2.9, time: [3, 0], id: 'clock' }, { kind: 'hanglamp', at: [-2.8, 1.8], y: 2.7 }, { kind: 'hanglamp', at: [2.8, 1.8], y: 2.7 }, { kind: 'hanglamp', at: [0, -1.8], y: 2.7 }],
  { desk_front: [0, -0.7, 3.14], desk_back: [0, -3.0, 0], table_a: [-2.8, 3.0, 3.14], table_b: [2.8, 3.0, 3.14], stacks: [-3.9, -3.1, 3.14], aisle: [0, 4.0, 0], door: [4.5, 8.5, 3.14] },
  [{ name: 'room', box: [-5.4, -3.9, 5.4, 8.8], y: [0.8, 2.7] }, { name: 'back', box: [-4.5, -3.75, 4.5, -2.6], y: [0.9, 2.4] }],
  ['library', 'indoors', 'room', 'books', 'book', 'shelf', 'shelves', 'reading', 'desk', 'school'], ['library', 'book', 'books', 'shelf', 'shelves', 'desk', 'table', 'lamp', 'clock', 'librarian'], 9);
