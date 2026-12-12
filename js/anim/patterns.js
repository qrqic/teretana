// Obrasci pokreta: ključne poze + rekviziti. Kutovi: vidi figure.js.
// mode 'pingpong' = naprijed-natrag, inače redom u krug. reset = nakon zadnje poze skok na prvu.

const G = 180;
const S = { tor: 0, n: [6, 4], f: [-4, -2], nl: [3, -1], fl: [-3, -1] };
const P = (o) => ({ ...S, ...o });
const F = (o) => ({ view: 'front', tilt: 0, la: [8, 6], ra: [8, 6], ll: [5, 5], rl: [5, 5], ...o });

// Sjedeći na klupi (bok na visini sjedala).
const SEAT = { tor: 0, nl: [90, 0], fl: [86, 2] };
const seatBench = { t: 'bench', x: 92, y: 140, w: 52 };

// Ležeći na leđima na klupi, glava lijevo.
const BENCH_LIE = { tor: -90, nl: [60, 0], fl: [56, 4], apt: 'hip', ax: 132, ay: 116 };
const lieBench = { t: 'bench', x: 50, y: 120, w: 100 };

const KNEEL = { tor: 0, nl: [0, -90, -90], fl: [2, -90, -90] };
const HIGH_PLANK = { tor: 92, n: [0, 0], f: [2, 2], nl: [-76, -76], fl: [-77, -77] };

export const PATTERNS = {
  stand: { frames: [P({}), P({ tor: 2 })], mode: 'pingpong', dur: 1400 },

  // Noge
  squat: {
    frames: [P({ tor: 4, n: [88, 92], f: [84, 88] }), P({ tor: 38, n: [88, 92], f: [84, 88], nl: [95, -38], fl: [90, -42] })],
    mode: 'pingpong',
  },
  deep_squat: { frames: [P({ tor: 32, n: [55, 110], f: [50, 105], nl: [112, -46], fl: [108, -48] }), P({ tor: 36, n: [55, 110], f: [50, 105], nl: [114, -48], fl: [110, -50] })], mode: 'pingpong', dur: 1500 },
  calf_raise: { frames: [P({ nl: [0, 0, 90], fl: [0, 0, 90] }), P({ nl: [0, 0, 38], fl: [0, 0, 38] })], mode: 'pingpong', dur: 700, props: [{ t: 'box', x: 112, w: 46, h: 8 }] },
  sl_rdl: {
    frames: [P({ n: [0, 0], f: [0, 0] }), P({ tor: 84, n: [0, 0], f: [0, 0], nl: [10, -6], fl: [-90, -90, -10] })],
    mode: 'pingpong', props: [{ t: 'db', only: 'nh' }],
  },
  hyperext: {
    frames: [
      { tor: 160, n: [-140, -50], f: [-140, -50], nl: [-50, -50], fl: [-52, -52], apt: 'hip', ax: 128, ay: 108 },
      { tor: 50, n: [-30, 60], f: [-30, 60], nl: [-50, -50], fl: [-52, -52], apt: 'hip', ax: 128, ay: 108 },
    ],
    mode: 'pingpong', props: [{ t: 'line', x1: 132, y1: 116, x2: 70, y2: 170, w: 10 }, { t: 'line', x1: 50, y1: 178, x2: 85, y2: 178, w: 6 }],
  },
  hip_thrust: {
    frames: [
      { tor: -55, n: [70, 110], f: [70, 110], nl: [125, 23], fl: [122, 25], apt: 'sh', ax: 86, ay: 134 },
      { tor: -90, n: [80, 100], f: [80, 100], nl: [90, 0], fl: [88, 2], apt: 'sh', ax: 86, ay: 134 },
    ],
    mode: 'pingpong', props: [{ t: 'bench', x: 34, y: 138, w: 56 }, { t: 'plate', at: 'hip', r: 15 }],
  },
  glute_bridge: {
    frames: [
      { tor: -90, n: [-5, -5], f: [-5, -5], nl: [140, 22], fl: [138, 24], apt: 'sh', ax: 72, ay: 170 },
      { tor: -115, n: [-5, -5], f: [-5, -5], nl: [110, 11], fl: [108, 13], apt: 'sh', ax: 72, ay: 170 },
    ],
    mode: 'pingpong',
  },
  nordic: {
    frames: [{ ...KNEEL, n: [40, 70], f: [36, 66] }, { tor: 58, n: [80, 60], f: [76, 56], nl: [-58, -90, -90], fl: [-56, -90, -90] }],
    mode: 'pingpong', dur: 1800, props: [{ t: 'bar', x1: 40, x2: 110, y: 171 }],
  },
  leg_curl: {
    frames: [
      { tor: 92, n: [0, 15], f: [2, 15], nl: [-88, -88, 0], fl: [-89, -89, 0], apt: 'hip', ax: 112, ay: 128 },
      { tor: 92, n: [0, 15], f: [2, 15], nl: [-88, 150, 230], fl: [-89, 148, 228], apt: 'hip', ax: 112, ay: 128 },
    ],
    mode: 'pingpong', props: [{ t: 'bench', x: 40, y: 134, w: 150 }],
  },
  sissy_squat: {
    frames: [P({ n: [70, 80], f: [66, 76] }), { tor: -32, n: [80, 85], f: [76, 81], nl: [62, -38, 40], fl: [58, -40, 40] }],
    mode: 'pingpong', dur: 1300, props: [{ t: 'pole', x: 172 }],
  },
  step_down: {
    frames: [
      P({ n: [80, 90], f: [76, 86], nl: [0, 0], fl: [14, 14], apt: 'na', ax: 115, ay: 158 }),
      P({ n: [85, 95], f: [80, 90], nl: [60, -30], fl: [36, 36], apt: 'na', ax: 115, ay: 158 }),
    ],
    mode: 'pingpong', dur: 1300, props: [{ t: 'box', x: 84, w: 54, h: 22 }],
  },
  bulgarian: {
    frames: [
      P({ tor: 8, n: [4, 0], f: [-4, 0], nl: [16, -6], fl: [-34, -110, -150] }),
      P({ tor: 18, n: [4, 0], f: [-4, 0], nl: [84, -26], fl: [-4, -100, -150] }),
    ],
    mode: 'pingpong', dur: 1100, props: [{ t: 'bench', x: 18, y: 136, w: 50 }, { t: 'db' }],
  },
  atg_split: {
    frames: [
      P({ tor: 4, nl: [22, -6], fl: [-26, -40, -10] }),
      P({ tor: 10, n: [60, 70], f: [56, 66], nl: [76, -40], fl: [-8, -94, -170] }),
    ],
    mode: 'pingpong', dur: 1300,
  },
  lunge_hold: {
    frames: [P({ tor: 4, nl: [84, -10], fl: [-6, -96, -170] }), P({ tor: 6, nl: [85, -10], fl: [-6, -97, -170] })],
    mode: 'pingpong', dur: 1600,
  },
  camel_squat: {
    frames: [{ ...KNEEL, n: [70, 85], f: [66, 81] }, { tor: 24, n: [80, 90], f: [76, 86], nl: [72, -90, -90], fl: [74, -90, -90] }],
    mode: 'pingpong', dur: 1300,
  },
  lateral_lunge: {
    frames: [F({ la: [15, -150], ra: [15, -150], ll: [6, 6], rl: [6, 6] }), F({ la: [15, -150], ra: [15, -150], ll: [62, 62], rl: [28, -8] })],
    mode: 'pingpong', dur: 1100,
  },
  cossack: {
    frames: [F({ la: [40, 60], ra: [40, 60], ll: [20, 20], rl: [20, 20] }), F({ la: [40, 60], ra: [40, 60], ll: [74, 76], rl: [42, -30] }), F({ la: [40, 60], ra: [40, 60], ll: [42, -30], rl: [74, 76] })],
    mode: 'pingpong', dur: 1300,
  },
  side_split: { frames: [F({ la: [14, 10], ra: [14, 10], ll: [44, 44], rl: [44, 44] }), F({ la: [16, 12], ra: [16, 12], ll: [62, 62], rl: [62, 62] })], mode: 'pingpong', dur: 1600 },
  adductor: {
    frames: [F({ la: [20, 20], ra: [20, 20], ll: [40, 30], rl: [40, 30], apt: 'hip', ax: 120, ay: 124 }), F({ la: [20, 20], ra: [20, 20], ll: [6, 4], rl: [6, 4], apt: 'hip', ax: 120, ay: 124 })],
    mode: 'pingpong', props: [{ t: 'bench', x: 96, y: 128, w: 48 }],
  },

  leg_press: {
    frames: [
      { tor: -60, n: [60, 20], f: [56, 16], nl: [175, 86, 176], fl: [172, 84, 174], apt: 'hip', ax: 104, ay: 142 },
      { tor: -60, n: [60, 20], f: [56, 16], nl: [135, 135, 225], fl: [133, 133, 223], apt: 'hip', ax: 104, ay: 142 },
    ],
    mode: 'pingpong', dur: 1000,
    props: [{ t: 'line', x1: 108, y1: 150, x2: 54, y2: 120, w: 9 }, { t: 'line', x1: 106, y1: 152, x2: 112, y2: 180, w: 6 }, { t: 'plate', at: 'na', r: 10 }],
  },

  // Skokovi
  box_jump: {
    frames: [
      P({ tor: 36, n: [-50, -40], f: [-55, -45], nl: [92, -36], fl: [88, -40], dx: -40 }),
      P({ tor: 6, n: [160, 170], f: [150, 160], nl: [14, -20], fl: [8, -24], dx: -10, lift: 32 }),
      P({ tor: 30, n: [70, 85], f: [66, 80], nl: [88, -36], fl: [84, -40], dx: 32, floor: G - 40 }),
    ],
    reset: true, dur: 520, hold: 380, props: [{ t: 'box', x: 128, w: 64, h: 40 }],
  },
  vertical_jump: {
    frames: [
      P({ tor: 34, n: [-50, -40], f: [-55, -45], nl: [92, -36], fl: [88, -40] }),
      P({ tor: 4, n: [170, 175], f: [165, 170], nl: [6, -8, 30], fl: [2, -10, 30], lift: 26 }),
    ],
    mode: 'pingpong', dur: 480, hold: 260,
  },
  broad_jump: {
    frames: [
      P({ tor: 40, n: [-55, -45], f: [-60, -50], nl: [94, -36], fl: [90, -40], dx: -45 }),
      P({ tor: 20, n: [120, 140], f: [115, 135], nl: [40, -20], fl: [30, -25], dx: 0, lift: 28 }),
      P({ tor: 34, n: [80, 95], f: [76, 90], nl: [92, -38], fl: [88, -40], dx: 45 }),
    ],
    reset: true, dur: 480, hold: 420,
  },
  pogo: { frames: [P({ n: [20, 30], f: [16, 26], nl: [4, -4, 60], fl: [0, -4, 60] }), P({ n: [24, 34], f: [20, 30], nl: [2, -2, 40], fl: [-2, -2, 40], lift: 12 })], mode: 'pingpong', dur: 220, hold: 40 },
  skater: {
    frames: [
      F({ tilt: -12, la: [40, 30], ra: [20, -40], ll: [8, 4], rl: [-18, -40], dx: -42 }),
      F({ tilt: 0, la: [60, 70], ra: [60, 70], ll: [20, 10], rl: [20, 10], dx: 0, lift: 30 }),
      F({ tilt: 12, la: [20, -40], ra: [40, 30], ll: [-18, -40], rl: [8, 4], dx: 42 }),
    ],
    mode: 'pingpong', dur: 520, hold: 380,
  },

  // Bacanja
  chest_throw: {
    frames: [P({ tor: 8, n: [20, 150], f: [16, 146], nl: [20, -10], fl: [-10, -16] }), P({ tor: 14, n: [88, 90], f: [84, 86], nl: [10, -4], fl: [-16, -18, 40] })],
    mode: 'pingpong', dur: 500, hold: 300, props: [{ t: 'wall', x: 214 }, { t: 'ball', at: 'nh', ox: 6, oy: 0 }],
  },
  slam: {
    frames: [P({ tor: -6, n: [176, 180], f: [172, 176], nl: [0, 0, 50], fl: [-4, -2, 50] }), P({ tor: 62, n: [30, 15], f: [26, 12], nl: [55, -30], fl: [50, -32] })],
    mode: 'pingpong', dur: 520, hold: 300, props: [{ t: 'ball', at: 'nh', oy: 8 }],
  },
  rot_throw: {
    frames: [F({ tilt: -6, ra: [-40, -70], la: [40, 70], ll: [14, 12], rl: [10, 8] }), F({ tilt: 6, ra: [80, 90], la: [-80, -100], ll: [10, 8], rl: [14, 12] })],
    mode: 'pingpong', dur: 520, hold: 300, props: [{ t: 'ball', at: 'nh', oy: 0 }],
  },
  woodchop: {
    frames: [F({ tilt: 8, ra: [140, 150], la: [-130, -140], ll: [14, 12], rl: [14, 12] }), F({ tilt: -8, ra: [-40, -30], la: [40, 30], ll: [14, 12], rl: [14, 12] })],
    mode: 'pingpong', dur: 900, props: [{ t: 'cable', x: 214, y: 30 }],
  },

  // Potisci
  bench_press: {
    frames: [{ ...BENCH_LIE, n: [165, 180], f: [162, 178] }, { ...BENCH_LIE, n: [70, 175], f: [66, 172] }],
    mode: 'pingpong', props: [lieBench, { t: 'plate', at: 'nh' }],
  },
  incline_press: {
    frames: [
      { tor: -55, n: [178, 180], f: [174, 178], nl: [80, 0], fl: [76, 4], apt: 'hip', ax: 136, ay: 132 },
      { tor: -55, n: [60, 172], f: [56, 170], nl: [80, 0], fl: [76, 4], apt: 'hip', ax: 136, ay: 132 },
    ],
    mode: 'pingpong', props: [{ t: 'line', x1: 140, y1: 140, x2: 80, y2: 98, w: 9 }, { t: 'bench', x: 110, y: 138, w: 40 }, { t: 'db' }],
  },
  fly: {
    frames: [
      { tor: -55, n: [176, 180], f: [172, 178], nl: [80, 0], fl: [76, 4], apt: 'hip', ax: 136, ay: 132 },
      { tor: -55, n: [118, 140], f: [114, 136], nl: [80, 0], fl: [76, 4], apt: 'hip', ax: 136, ay: 132 },
    ],
    mode: 'pingpong', dur: 1100, props: [{ t: 'line', x1: 140, y1: 140, x2: 80, y2: 98, w: 9 }, { t: 'bench', x: 110, y: 138, w: 40 }, { t: 'db' }],
  },
  machine_press: {
    frames: [{ ...SEAT, tor: -8, n: [-30, 90], f: [-34, 86] }, { ...SEAT, tor: -8, n: [88, 90], f: [84, 86] }],
    mode: 'pingpong', props: [seatBench, { t: 'line', x1: 92, y1: 140, x2: 84, y2: 80, w: 8 }],
  },
  overhead_press: {
    frames: [{ ...SEAT, n: [60, 178], f: [56, 176] }, { ...SEAT, n: [176, 180], f: [172, 178] }],
    mode: 'pingpong', props: [seatBench, { t: 'line', x1: 94, y1: 140, x2: 92, y2: 76, w: 8 }, { t: 'db' }],
  },
  dips: {
    frames: [
      { tor: 6, n: [0, 0], f: [-2, -2], nl: [12, -70], fl: [16, -64], apt: 'nh', ax: 128, ay: 104 },
      { tor: 26, n: [-72, 22], f: [-74, 20], nl: [20, -60], fl: [24, -56], apt: 'nh', ax: 128, ay: 104 },
    ],
    mode: 'pingpong', props: [{ t: 'bar', x1: 96, x2: 166, y: 106 }, { t: 'line', x1: 160, y1: 108, x2: 160, y2: 180, w: 5 }],
  },
  crossover: {
    frames: [F({ la: [110, 100], ra: [110, 100], ll: [8, 6], rl: [8, 6] }), F({ la: [-20, -30], ra: [-20, -30], ll: [8, 6], rl: [8, 6] })],
    mode: 'pingpong', props: [{ t: 'cable', x: 22, y: 30, to: 'fh' }, { t: 'cable', x: 218, y: 30, to: 'nh' }],
  },
  lateral_raise: { frames: [F({ la: [8, 8], ra: [8, 8] }), F({ la: [86, 92], ra: [86, 92] })], mode: 'pingpong', props: [{ t: 'db' }] },
  pushdown: {
    frames: [P({ tor: 10, n: [2, 100], f: [-2, 96] }), P({ tor: 10, n: [2, 2], f: [-2, -2] })],
    mode: 'pingpong', dur: 800, props: [{ t: 'cable', x: 150, y: 14 }],
  },
  overhead_ext: {
    frames: [P({ n: [168, -12], f: [164, -14] }), P({ n: [168, 176], f: [164, 172] })],
    mode: 'pingpong', props: [{ t: 'db', only: 'nh' }],
  },
  curl: { frames: [P({ n: [0, 6], f: [-4, 2] }), P({ n: [6, 150], f: [2, 146] })], mode: 'pingpong', dur: 800, props: [{ t: 'db' }] },
  pullover: {
    frames: [P({ tor: 24, n: [150, 150], f: [146, 146] }), P({ tor: 24, n: [12, 12], f: [8, 8] })],
    mode: 'pingpong', props: [{ t: 'cable', x: 210, y: 18 }],
  },

  // Vuče
  pullup: {
    frames: [
      P({ n: [180, 180], f: [178, 178], nl: [6, -16], fl: [10, -22], apt: 'nh', ax: 128, ay: 30 }),
      P({ tor: 8, head: -10, n: [48, 172], f: [44, 170], nl: [14, -40], fl: [18, -44], apt: 'nh', ax: 128, ay: 30 }),
    ],
    mode: 'pingpong', dur: 1000, props: [{ t: 'bar', x1: 70, x2: 190, y: 30 }],
  },
  pullup_negative: {
    frames: [
      P({ tor: 8, head: -10, n: [48, 172], f: [44, 170], nl: [14, -40], fl: [18, -44], apt: 'nh', ax: 128, ay: 30 }),
      P({ n: [180, 180], f: [178, 178], nl: [6, -16], fl: [10, -22], apt: 'nh', ax: 128, ay: 30 }),
    ],
    reset: true, dur: 2600, hold: 300, props: [{ t: 'bar', x1: 70, x2: 190, y: 30 }],
  },
  scap_pullup: {
    frames: [P({ n: [180, 180], f: [178, 178], nl: [6, -16], fl: [10, -22], apt: 'nh', ax: 128, ay: 30 }), P({ n: [180, 180], f: [178, 178], nl: [6, -16], fl: [10, -22], apt: 'nh', ax: 128, ay: 30, dy: -9 })],
    mode: 'pingpong', dur: 700, props: [{ t: 'bar', x1: 70, x2: 190, y: 30 }],
  },
  dead_hang: {
    frames: [P({ n: [180, 180], f: [178, 178], nl: [4, -8], fl: [8, -12], apt: 'nh', ax: 128, ay: 30 }), P({ n: [182, 182], f: [180, 180], nl: [8, -6], fl: [12, -10], apt: 'nh', ax: 128, ay: 30 })],
    mode: 'pingpong', dur: 1600, props: [{ t: 'bar', x1: 70, x2: 190, y: 30 }],
  },
  hanging_leg_raise: {
    frames: [P({ n: [180, 180], f: [178, 178], nl: [2, 0], fl: [4, 2], apt: 'nh', ax: 128, ay: 30 }), P({ tor: -6, n: [180, 180], f: [178, 178], nl: [90, 90, 180], fl: [92, 92, 182], apt: 'nh', ax: 128, ay: 30 })],
    mode: 'pingpong', props: [{ t: 'bar', x1: 70, x2: 190, y: 30 }],
  },
  hanging_knee: {
    frames: [P({ n: [180, 180], f: [178, 178], nl: [2, 0], fl: [4, 2], apt: 'nh', ax: 128, ay: 30 }), P({ tor: -4, n: [180, 180], f: [178, 178], nl: [105, 0], fl: [100, -4], apt: 'nh', ax: 128, ay: 30 })],
    mode: 'pingpong', props: [{ t: 'bar', x1: 70, x2: 190, y: 30 }],
  },
  db_row: {
    frames: [P({ tor: 80, n: [0, 0], f: [12, 0], nl: [16, -10], fl: [-14, -6] }), P({ tor: 80, n: [-72, 2], f: [12, 0], nl: [16, -10], fl: [-14, -6] })],
    mode: 'pingpong', props: [{ t: 'bench', x: 150, y: 128, w: 60 }, { t: 'db', only: 'nh' }],
  },
  chest_row: {
    frames: [P({ tor: 48, n: [0, 0], f: [-4, -2], nl: [-12, -6], fl: [-16, -8] }), P({ tor: 48, n: [-84, 0], f: [-88, -2], nl: [-12, -6], fl: [-16, -8] })],
    mode: 'pingpong', props: [{ t: 'line', x1: 132, y1: 122, x2: 176, y2: 76, w: 9 }, { t: 'db' }],
  },
  cable_row: {
    frames: [P({ tor: 10, n: [86, 90], f: [82, 86], nl: [80, 100, 180], fl: [78, 98, 178] }), P({ tor: -8, n: [-44, 90], f: [-48, 86], nl: [80, 100, 180], fl: [78, 98, 178] })],
    mode: 'pingpong', props: [{ t: 'cable', x: 222, y: 150 }],
  },
  lat_pulldown: {
    frames: [{ ...SEAT, tor: -6, n: [176, 180], f: [172, 178] }, { ...SEAT, tor: -12, n: [28, 162], f: [24, 160] }],
    mode: 'pingpong', props: [seatBench, { t: 'cable', x: 128, y: 6 }],
  },
  face_pull: {
    frames: [P({ tor: -4, n: [82, 86], f: [78, 82] }), P({ tor: -6, n: [-100, 120], f: [-104, 116] })],
    mode: 'pingpong', props: [{ t: 'cable', x: 222, y: 64 }],
  },
  rear_delt: { frames: [P({ tor: 76, n: [0, 0], f: [-2, -2], nl: [14, -8], fl: [12, -8] }), P({ tor: 76, n: [-72, -64], f: [-76, -68], nl: [14, -8], fl: [12, -8] })], mode: 'pingpong', props: [{ t: 'db' }] },
  pull_apart: { frames: [F({ la: [80, 80], ra: [80, 80] }), F({ la: [96, 96], ra: [96, 96] })], mode: 'pingpong', props: [{ t: 'band' }] },
  band_circle: {
    frames: [P({ n: [90, 90], f: [86, 86] }), P({ n: [180, 180], f: [176, 176] }), P({ n: [-40, -40], f: [-44, -44] })],
    mode: 'pingpong', dur: 900,
  },

  // Core
  plank: { frames: [{ tor: 92, n: [0, 90], f: [2, 90], nl: [-80, -80], fl: [-81, -81] }, { tor: 94, n: [0, 90], f: [2, 90], nl: [-80, -80], fl: [-81, -81] }], mode: 'pingpong', dur: 1500 },
  side_plank: {
    frames: [{ tor: 70, n: [0, 90], f: [178, 178], nl: [-70, -70], fl: [-71, -71] }, { tor: 66, n: [0, 90], f: [178, 178], nl: [-74, -74], fl: [-75, -75] }],
    mode: 'pingpong', dur: 1300,
  },
  copenhagen: {
    frames: [{ tor: 70, n: [0, 90], f: [178, 178], nl: [-70, -70], fl: [-40, -90], floor: G }, { tor: 66, n: [0, 90], f: [178, 178], nl: [-74, -74], fl: [-44, -94] }],
    mode: 'pingpong', dur: 1300, props: [{ t: 'bench', x: 24, y: 142, w: 54 }],
  },
  dead_bug: {
    frames: [
      { tor: -90, n: [180, 180], f: [180, 180], nl: [180, 90, 180], fl: [178, 88, 178], apt: 'sh', ax: 70, ay: 168 },
      { tor: -90, n: [180, 180], f: [-86, -90], nl: [92, 92, 182], fl: [178, 88, 178], apt: 'sh', ax: 70, ay: 168 },
      { tor: -90, n: [180, 180], f: [180, 180], nl: [180, 90, 180], fl: [178, 88, 178], apt: 'sh', ax: 70, ay: 168 },
      { tor: -90, n: [-86, -90], f: [180, 180], nl: [180, 90, 180], fl: [92, 92, 182], apt: 'sh', ax: 70, ay: 168 },
    ],
    dur: 800,
  },
  hollow: {
    frames: [{ tor: -78, n: [-102, -102], f: [-104, -104], nl: [80, 80, 170], fl: [79, 79, 169], apt: 'hip', ax: 126, ay: 172 }, { tor: -76, n: [-100, -100], f: [-102, -102], nl: [77, 77, 167], fl: [76, 76, 166], apt: 'hip', ax: 126, ay: 172 }],
    mode: 'pingpong', dur: 1400,
  },
  bird_dog: {
    frames: [
      { tor: 90, n: [0, 0], f: [2, 2], nl: [0, -90, -90], fl: [2, -90, -90] },
      { tor: 90, n: [90, 90], f: [2, 2], nl: [0, -90, -90], fl: [-90, -90, -90] },
      { tor: 90, n: [0, 0], f: [2, 2], nl: [0, -90, -90], fl: [2, -90, -90] },
      { tor: 90, n: [0, 0], f: [90, 90], nl: [-90, -90, -90], fl: [2, -90, -90] },
    ],
    dur: 900,
  },
  pallof: {
    frames: [P({ n: [24, 150], f: [20, 146], nl: [10, -4], fl: [-10, -4] }), P({ n: [88, 90], f: [84, 86], nl: [10, -4], fl: [-10, -4] })],
    mode: 'pingpong', props: [{ t: 'cable', x: 16, y: 104 }],
  },
  reverse_crunch: {
    frames: [
      { tor: -98, n: [-160, -160], f: [-160, -160], nl: [140, 90], fl: [138, 88], apt: 'sh', ax: 74, ay: 124 },
      { tor: -125, n: [-160, -160], f: [-160, -160], nl: [205, 120], fl: [203, 118], apt: 'sh', ax: 74, ay: 124 },
    ],
    mode: 'pingpong', props: [{ t: 'bench', x: 30, y: 128, w: 110 }],
  },
  curl_up: {
    frames: [
      { tor: -90, n: [90, 90], f: [88, 88], nl: [150, 22], fl: [95, 95, 185], apt: 'hip', ax: 124, ay: 172 },
      { tor: -76, head: 6, n: [90, 90], f: [88, 88], nl: [150, 22], fl: [95, 95, 185], apt: 'hip', ax: 124, ay: 172 },
    ],
    mode: 'pingpong', dur: 1400,
  },
  crunch: {
    frames: [
      { tor: -118, n: [-40, 120], f: [-44, 116], nl: [70, 10], fl: [68, 12], apt: 'hip', ax: 126, ay: 118 },
      { tor: -30, n: [10, 150], f: [6, 146], nl: [70, 10], fl: [68, 12], apt: 'hip', ax: 126, ay: 118 },
    ],
    mode: 'pingpong', props: [{ t: 'line', x1: 128, y1: 126, x2: 60, y2: 152, w: 9 }, { t: 'bench', x: 116, y: 124, w: 36, legs: true }],
  },
  farmers: {
    frames: [P({ n: [0, 0], f: [0, 0], nl: [22, -4], fl: [-20, -26] }), P({ n: [0, 0], f: [0, 0], nl: [-20, -26], fl: [22, -4] })],
    mode: 'pingpong', dur: 520, hold: 60, props: [{ t: 'db' }],
  },
  walk_back: { frames: [P({ n: [-20, -10], f: [20, 30], nl: [22, -4], fl: [-20, -26] }), P({ n: [20, 30], f: [-20, -10], nl: [-20, -26], fl: [22, -4] })], mode: 'pingpong', dur: 650, hold: 60 },
  tke: {
    frames: [P({ n: [10, 20], f: [6, 16], nl: [24, -26], fl: [-3, -1] }), P({ n: [10, 20], f: [6, 16], nl: [0, 0], fl: [-3, -1] })],
    mode: 'pingpong', dur: 700, props: [{ t: 'pole', x: 210 }, { t: 'cable', x: 212, y: 136, to: 'nk' }],
  },
  bike: {
    frames: [P({ tor: 30, n: [60, 70], f: [56, 66], nl: [60, -30], fl: [100, 10], apt: 'hip', ax: 118, ay: 112 }), P({ tor: 30, n: [60, 70], f: [56, 66], nl: [100, 10], fl: [60, -30], apt: 'hip', ax: 118, ay: 112 })],
    mode: 'pingpong', dur: 500, hold: 0, props: [{ t: 'line', x1: 106, y1: 118, x2: 130, y2: 118, w: 6 }, { t: 'line', x1: 118, y1: 120, x2: 128, y2: 176, w: 5 }],
  },
  leg_swing: { frames: [P({ n: [80, 90], nl: [-40, -40], fl: [0, 0] }), P({ n: [80, 90], nl: [70, 70], fl: [0, 0] })], mode: 'pingpong', dur: 700, props: [{ t: 'pole', x: 196 }] },
  wgs: {
    frames: [P({ tor: 70, n: [40, 30], f: [10, 0], nl: [86, -22], fl: [-68, -68, 20] }), P({ tor: 70, n: [180, 180], f: [10, 0], nl: [86, -22], fl: [-68, -68, 20] })],
    mode: 'pingpong', dur: 1000,
  },
  inchworm: {
    frames: [P({ n: [0, 0], f: [0, 0] }), P({ tor: 150, n: [0, 0], f: [0, 0], nl: [4, 0], fl: [2, 0] }), { ...HIGH_PLANK }],
    mode: 'pingpong', dur: 1000,
  },
  grasshopper: {
    frames: [{ ...HIGH_PLANK }, { ...HIGH_PLANK, tor: 84, nl: [60, 95, 185], fl: [-70, -70] }],
    mode: 'pingpong', dur: 700,
  },
  gorilla: {
    frames: [P({ tor: 54, n: [0, 0], f: [2, 2], nl: [112, -46], fl: [108, -48] }), { ...HIGH_PLANK }],
    mode: 'pingpong', dur: 650,
  },

  // Mobilnost
  hip_9090: {
    frames: [{ tor: 0, n: [20, 10], f: [-20, -10], nl: [84, 100, 190], fl: [-100, -80, -170], apt: 'hip', ax: 118, ay: 166 }, { tor: 26, n: [40, 20], f: [10, 0], nl: [84, 100, 190], fl: [-100, -80, -170], apt: 'hip', ax: 118, ay: 166 }],
    mode: 'pingpong', dur: 1500,
  },
  frog: { frames: [{ tor: 90, n: [0, 90], f: [2, 90], nl: [0, -90, -90], fl: [2, -90, -90] }, { tor: 96, n: [10, 90], f: [12, 90], nl: [30, -90, -90], fl: [32, -90, -90], dx: -10 }], mode: 'pingpong', dur: 1500 },
  elephant: {
    frames: [{ tor: 140, n: [-4, -4], f: [-2, -2], nl: [8, 4], fl: [24, -30] }, { tor: 140, n: [-4, -4], f: [-2, -2], nl: [24, -30], fl: [8, 4] }],
    mode: 'pingpong', dur: 800,
  },
  seated_gm: {
    frames: [{ tor: 0, n: [60, 90], f: [56, 86], nl: [90, 90, 180], fl: [88, 88, 178] }, { tor: 56, n: [70, 90], f: [66, 86], nl: [90, 90, 180], fl: [88, 88, 178] }],
    mode: 'pingpong', dur: 1300,
  },
  pike_pulse: {
    frames: [{ tor: 10, n: [30, 10], f: [26, 8], nl: [90, 90, 180], fl: [88, 88, 178] }, { tor: 6, n: [30, 10], f: [26, 8], nl: [80, 80, 170], fl: [78, 78, 168] }],
    mode: 'pingpong', dur: 450, hold: 80,
  },
  couch: {
    frames: [{ tor: 0, n: [10, 0], f: [-6, -4], nl: [86, -4], fl: [-12, 180, 270] }, { tor: -10, n: [10, 0], f: [-6, -4], nl: [88, -4], fl: [-14, 180, 270] }],
    mode: 'pingpong', dur: 1500, props: [{ t: 'wall', x: 70 }],
  },
  pigeon: {
    frames: [{ tor: 10, n: [10, 0], f: [4, -4], nl: [88, 160], fl: [-90, -90, -180] }, { tor: 66, n: [40, 60], f: [36, 56], nl: [88, 160], fl: [-90, -90, -180] }],
    mode: 'pingpong', dur: 1500,
  },
  calf_stretch: { frames: [P({ n: [80, 90], nl: [0, 0, 90], fl: [-6, -2, 90], floor: G - 18 }), P({ n: [80, 90], nl: [0, 0, 122], fl: [-6, -2, 90], floor: G - 18 })], mode: 'pingpong', dur: 1300, props: [{ t: 'box', x: 96, w: 50, h: 18 }] },
  child_pose: { frames: [{ tor: 118, n: [96, 96], f: [94, 94], nl: [70, -90, -90], fl: [72, -90, -90] }, { tor: 124, n: [100, 100], f: [98, 98], nl: [72, -90, -90], fl: [74, -90, -90] }], mode: 'pingpong', dur: 1600 },
  thoracic_ext: {
    frames: [{ tor: 78, n: [176, 180], f: [172, 178], nl: [0, -90, -90], fl: [2, -90, -90] }, { tor: 100, n: [178, 180], f: [174, 178], nl: [0, -90, -90], fl: [2, -90, -90] }],
    mode: 'pingpong', dur: 1400, props: [{ t: 'bench', x: 150, y: 128, w: 60 }],
  },
  chest_stretch: { frames: [P({ n: [-88, -88] }), P({ tor: 8, n: [-92, -92] })], mode: 'pingpong', dur: 1600, props: [{ t: 'pole', x: 56 }] },
  thoracic_rot: {
    frames: [
      { tor: -90, n: [90, 90], f: [88, 88], nl: [150, 60], fl: [148, 58], apt: 'hip', ax: 132, ay: 172 },
      { tor: -90, head: -30, n: [-80, -80], f: [88, 88], nl: [150, 60], fl: [148, 58], apt: 'hip', ax: 132, ay: 172 },
    ],
    mode: 'pingpong', dur: 1500,
  },
};
