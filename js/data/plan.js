// Plan treninga (Faza 1 do 14.1.2027.). Mijenja ga Claude.
// reps: [min, max]. sec: sekunde za vježbe na vrijeme. rest: pauza u sekundama.
// group: ista slova jedno za drugim = superset (serije se izmjenjuju).
// prog: pravilo napredovanja po tjednima (vidi js/logic/program.js).

export const PROGRAM = {
  start: '2026-11-30', // ponedjeljak, tjedan 1
  appStart: '2026-12-01', // prvi trening; prije toga kalendar nema boja
  end: '2027-01-14',
  phases: [
    { key: 'faza1', label: 'Faza 1', from: '2026-11-30', to: '2026-12-27' },
    { key: 'lagani', label: 'Lakši tjedan', from: '2026-12-28', to: '2027-01-03' },
    { key: 'faza2', label: 'Faza 2', from: '2027-01-04', to: '2027-01-14' },
  ],
};

export const WARMUP = [
  ['w_bike', '5 min'],
  ['w_leg_swings', '10 + 10 po nozi'],
  ['w_wgs', '5 po strani'],
  ['w_glute_bridge', '15'],
  ['w_inchworm', '5'],
];

export const WARMUP_UPPER = [
  ['w_band_circles', '10'],
  ['w_pull_apart', '20'],
  ['w_scap_pullup', '10'],
];

export const KNEE_BLOCK = [
  ['k_backward_walk', '3 min, nagib 5–10 %'],
  ['k_tke', '2 × 20 po nozi'],
  ['k_deep_knee', '2 × 10 po nozi'],
  ['k_ankle_hops', '2 × 20'],
  ['k_grasshopper', '2 × 6 po strani'],
  ['k_gorilla', '2 × 5'],
  ['k_flossing', '1 krug po nozi'],
];

export const BLOK_K = [
  ['m_9090', '60 s po strani'],
  ['m_frog', '90 s'],
  ['m_elephant', '10 po nozi'],
  ['m_seated_gm', '2 × 10'],
  ['m_pike_pulse', '2 × 10'],
  ['m_couch', '45 s po strani'],
  ['m_side_split', '60 s'],
];

// Skraćeni blokovi za kratke treninge (Full body).
export const WARMUP_SHORT = [
  ['w_bike', '3 min'],
  ['w_leg_swings', '10 + 10 po nozi'],
  ['w_wgs', '5 po strani'],
  ['w_band_circles', '10'],
];

export const BLOK_K_SHORT = [
  ['m_9090', '45 s po strani'],
  ['m_couch', '45 s po strani'],
  ['m_seated_gm', '1 × 10'],
  ['m_side_split', '45 s'],
];

// Redoslijed u tjednu: indeks 0 = ponedjeljak ... 6 = nedjelja (odmor).
export const WEEK = ['pon', 'uto', 'sri', 'cet', 'pet', 'sub', null];

export const DAYS = {
  pon: {
    name: 'Ponedjeljak',
    short: 'Prsa',
    mini: 'Prsa',
    title: 'Prsa, ramena, triceps',
    upper: true,
    knee: false,
    exercises: [
      { id: 'med_chest_throw', sets: 3, reps: [6, 6], rest: 60, prog: 'plyo' },
      { id: 'bench_press', sets: 4, reps: [6, 8], rest: 150 },
      { id: 'incline_db_press', sets: 4, reps: [8, 10], rest: 120 },
      { id: 'dips', sets: 3, reps: [8, 12], rest: 90 },
      { id: 'cable_crossover', sets: 3, reps: [12, 15], rest: 60 },
      { id: 'seated_db_press', sets: 3, reps: [8, 10], rest: 120 },
      { id: 'lateral_raise', sets: 3, reps: [12, 15], rest: 60, group: 'A' },
      { id: 'tricep_rope', sets: 3, reps: [12, 12], rest: 60, group: 'A' },
      { id: 'overhead_cable_ext', sets: 3, reps: [10, 12], rest: 60 },
    ],
    core: [['c_dead_bug', '8 po strani'], ['c_hollow', '25 s'], ['c_side_plank', '30 s po strani']],
    mobility: [['m_thoracic_ext', '10'], ['m_chest_stretch', '45 s po strani']],
  },
  uto: {
    name: 'Utorak',
    short: 'Noge A',
    mini: 'Noge A',
    title: 'Noge A: stražnja loža i gluteusi',
    upper: false,
    knee: true,
    exercises: [
      { id: 'box_jump', sets: 4, reps: [4, 4], rest: 90, prog: 'plyo' },
      { id: 'cmj', sets: 3, reps: [5, 5], rest: 60, prog: 'plyo' },
      { id: 'hip_thrust', sets: 4, reps: [8, 10], rest: 120 },
      { id: 'nordic', sets: 3, reps: [4, 4], rest: 120, prog: 'nordic' },
      { id: 'sl_rdl', sets: 3, reps: [8, 8], rest: 90 },
      { id: 'sissy_squat', sets: 3, reps: [8, 10], rest: 90 },
      { id: 'patrick_stepup', sets: 3, reps: [12, 12], rest: 60 },
      { id: 'leg_curl', sets: 3, reps: [10, 12], rest: 90 },
      { id: 'hyperext_glute', sets: 3, reps: [12, 15], rest: 60 },
      { id: 'calf_raise_bigtoe', sets: 4, reps: [12, 15], rest: 60 },
    ],
    core: [['c_pallof', '10 po strani'], ['c_reverse_crunch', '12'], ['c_bird_dog', '8 po strani']],
    mobility: [['m_pigeon', '45 s po strani'], ['m_calf_stretch', '45 s po nozi']],
  },
  sri: {
    name: 'Srijeda',
    short: 'Leđa',
    mini: 'Leđa',
    title: 'Leđa, biceps, zgibovi',
    upper: true,
    knee: false,
    exercises: [
      { id: 'med_slam', sets: 3, reps: [6, 6], rest: 60, prog: 'plyo' },
      { id: 'pullup', sets: 5, reps: [4, 4], rest: 150, prog: 'pullup_heavy' },
      { id: 'neg_pullup', sets: 2, reps: [3, 3], rest: 120 },
      { id: 'db_row', sets: 4, reps: [8, 10], rest: 90 },
      { id: 'seated_cable_row', sets: 3, reps: [10, 12], rest: 90 },
      { id: 'lat_pulldown_close', sets: 3, reps: [10, 12], rest: 90 },
      { id: 'face_pull', sets: 3, reps: [15, 15], rest: 60, group: 'A' },
      { id: 'rear_delt_fly', sets: 3, reps: [15, 15], rest: 60, group: 'A' },
      { id: 'incline_curl', sets: 3, reps: [10, 12], rest: 60, group: 'B' },
      { id: 'hammer_curl', sets: 3, reps: [10, 12], rest: 60, group: 'B' },
    ],
    core: [['c_hanging_leg_raise', '10–12'], ['c_mcgill_curlup', '8'], ['c_side_plank', '30 s po strani']],
    mobility: [['m_dead_hang', '2 × 30 s'], ['m_lat_stretch', '45 s po strani']],
  },
  cet: {
    name: 'Četvrtak',
    short: 'Noge B',
    mini: 'Noge B',
    title: 'Noge B: jednonožno, aduktori, kukovi',
    upper: false,
    knee: true,
    exercises: [
      { id: 'skater_bound', sets: 4, reps: [5, 5], rest: 75, prog: 'plyo' },
      { id: 'broad_jump', sets: 3, reps: [4, 4], rest: 90, prog: 'plyo' },
      { id: 'med_rot_throw', sets: 3, reps: [6, 6], rest: 60 },
      { id: 'bulgarian', sets: 4, reps: [8, 8], rest: 120 },
      { id: 'atg_split', sets: 3, reps: [8, 8], rest: 90 },
      { id: 'poliquin_stepup', sets: 3, reps: [12, 12], rest: 60 },
      { id: 'lunge_iso', sets: 3, sec: 30, rest: 60 },
      { id: 'lateral_lunge', sets: 3, reps: [8, 8], rest: 90 },
      { id: 'copenhagen', sets: 3, sec: 20, rest: 60, prog: 'copenhagen' },
      { id: 'adductor_machine', sets: 3, reps: [12, 15], rest: 60 },
      { id: 'floating_camel', sets: 2, reps: [10, 10], rest: 60 },
      { id: 'sl_calf_bigtoe', sets: 3, reps: [12, 12], rest: 60 },
    ],
    core: [['c_farmers', '40 s'], ['c_woodchop', '10 po strani'], ['c_dead_bug', '8 po strani']],
    mobility: [['m_cossack', '8 po strani'], ['m_deep_squat', '60 s']],
  },
  pet: {
    name: 'Petak',
    short: 'Prsa i leđa',
    mini: 'Prsa+leđa',
    title: 'Prsa i leđa, zgibovi volumen',
    upper: true,
    knee: false,
    exercises: [
      { id: 'pullup_volume', total: 25, reps: [3, 4], rest: 75, prog: 'pullup_volume' },
      { id: 'flat_db_press', sets: 4, reps: [8, 10], rest: 120 },
      { id: 'chest_supported_row', sets: 4, reps: [8, 10], rest: 90 },
      { id: 'chest_press_machine', sets: 3, reps: [10, 12], rest: 90 },
      { id: 'lat_pulldown_wide', sets: 3, reps: [10, 12], rest: 90 },
      { id: 'incline_db_fly', sets: 3, reps: [12, 12], rest: 60 },
      { id: 'cable_pullover', sets: 3, reps: [12, 15], rest: 60 },
    ],
    core: [['c_incline_crunch_rot', '12'], ['c_pallof', '10 po strani'], ['c_plank', '45 s']],
    mobility: [['m_thoracic_rot', '8 po strani'], ['m_chest_stretch', '45 s po strani']],
  },
  sub: {
    name: 'Subota',
    short: 'Ramena i ruke',
    mini: 'Ruke',
    title: 'Ramena i ruke',
    upper: true,
    knee: false,
    exercises: [
      { id: 'arnold_press', sets: 4, reps: [8, 10], rest: 120 },
      { id: 'lateral_raise', sets: 4, reps: [12, 15], rest: 60, note: 'Zadnja serija: dropset (spusti težinu i nastavi).' },
      { id: 'cable_lateral', sets: 3, reps: [12, 15], rest: 60 },
      { id: 'face_pull', sets: 3, reps: [15, 15], rest: 60 },
      { id: 'chinup_light', sets: 4, reps: [3, 3], rest: 60 },
      { id: 'barbell_curl', sets: 3, reps: [8, 10], rest: 90, group: 'A' },
      { id: 'close_grip_bench', sets: 3, reps: [8, 10], rest: 90, group: 'A' },
      { id: 'cable_curl', sets: 3, reps: [12, 12], rest: 60, group: 'B' },
      { id: 'db_overhead_ext', sets: 3, reps: [12, 12], rest: 60, group: 'B' },
      { id: 'hammer_curl', sets: 2, reps: [12, 12], rest: 60, group: 'C' },
      { id: 'tricep_pushdown_bar', sets: 2, reps: [15, 15], rest: 60, group: 'C' },
    ],
    core: [['c_hanging_knee_rot', '10'], ['c_side_plank_hip', '10 po strani'], ['c_hollow', '25 s']],
    mobility: [['m_pnf', '3 puta po strani']],
    longMobility: true,
  },
  // Nije u rasporedu: biraš ga kad želiš ("Promijeni trening").
  full: {
    name: 'Po izboru',
    short: 'Full body',
    mini: 'Full',
    title: 'Full body: cijelo tijelo, više ponavljanja',
    upper: false,
    knee: false,
    compact: true,
    exercises: [
      { id: 'leg_press', sets: 3, reps: [15, 15], rest: 60, group: 'A' },
      { id: 'lat_pulldown_wide', sets: 3, reps: [12, 15], rest: 60, group: 'A' },
      { id: 'flat_db_press', sets: 3, reps: [12, 15], rest: 60, group: 'B' },
      { id: 'seated_cable_row', sets: 3, reps: [12, 15], rest: 60, group: 'B' },
      { id: 'leg_curl', sets: 3, reps: [15, 15], rest: 45, group: 'C' },
      { id: 'lateral_raise', sets: 3, reps: [15, 15], rest: 45, group: 'C' },
      { id: 'adductor_machine', sets: 2, reps: [15, 15], rest: 45, group: 'D' },
      { id: 'face_pull', sets: 2, reps: [15, 15], rest: 45, group: 'D' },
      { id: 'hammer_curl', sets: 2, reps: [15, 15], rest: 45, group: 'E' },
      { id: 'tricep_rope', sets: 2, reps: [15, 15], rest: 45, group: 'E' },
    ],
    core: [['c_plank', '30 s'], ['c_dead_bug', '8 po strani']],
    mobility: [],
  },
};
