// Katalog vježbi. load: 'kg' (težina), 'bw' (vlastita težina, kg = dodatni teret, neobavezno), 'none' (bez kila).
// kind: 'reps' (zadano), 'time' (sekunde). side: 'nozi' | 'strani' | 'ruci' => cilj je "po nozi/strani/ruci".
// muscles: mišićne skupine za statistiku volumena (prva je glavna).

export const MUSCLES = {
  prsa: 'Prsa',
  leda: 'Leđa',
  ramena: 'Ramena',
  biceps: 'Biceps',
  triceps: 'Triceps',
  kvadriceps: 'Kvadriceps',
  loza: 'Stražnja loža',
  gluteusi: 'Gluteusi',
  aduktori: 'Aduktori',
  listovi: 'Listovi',
  core: 'Core',
};

export const EXERCISES = {
  // Ponedjeljak
  med_chest_throw: { name: 'Bacanje medicinke od prsa u zid', muscles: ['prsa', 'triceps'], load: 'kg', anim: 'chest_throw', note: 'Eksplozivno, uhvati loptu i odmah ponovi.' },
  bench_press: { name: 'Bench press sa šipkom', muscles: ['prsa', 'triceps', 'ramena'], load: 'kg', anim: 'bench_press', note: 'Lopatice skupljene, stopala čvrsto na podu.' },
  incline_db_press: { name: 'Kosi potisak bučicama (30°)', muscles: ['prsa', 'ramena', 'triceps'], load: 'kg', anim: 'incline_press', note: 'Spuštanje 3 s.' },
  dips: { name: 'Propadanja (dips)', muscles: ['prsa', 'triceps'], load: 'bw', anim: 'dips', note: 'Trup blago naprijed za prsa.' },
  cable_crossover: { name: 'Razvlačenje na sajli (crossover)', muscles: ['prsa'], load: 'kg', anim: 'crossover', note: 'Stisni prsa 1 s u sredini.' },
  seated_db_press: { name: 'Potisak bučicama iznad glave, sjedeći', muscles: ['ramena', 'triceps'], load: 'kg', anim: 'overhead_press', note: 'Leđa uz naslon.' },
  lateral_raise: { name: 'Odručenje bučicama', muscles: ['ramena'], load: 'kg', anim: 'lateral_raise', note: 'Do visine ramena, bez zamaha.' },
  tricep_rope: { name: 'Triceps ekstenzija na sajli s užetom', muscles: ['triceps'], load: 'kg', anim: 'pushdown', note: 'Razdvoji uže dolje.' },
  overhead_cable_ext: { name: 'Triceps ekstenzija iznad glave na sajli', muscles: ['triceps'], load: 'kg', anim: 'overhead_ext', note: 'Puno istezanje, laktovi naprijed.' },

  // Utorak
  box_jump: { name: 'Skok na kutiju (box jump)', muscles: ['kvadriceps', 'gluteusi'], load: 'none', anim: 'box_jump', note: 'Maksimalan skok, tih doskok, silaziš korakom.' },
  cmj: { name: 'Skok u vis iz mjesta', muscles: ['kvadriceps', 'gluteusi'], load: 'none', anim: 'vertical_jump', note: 'Zamah rukama, svaki skok maksimalan.' },
  hip_thrust: { name: 'Hip thrust sa šipkom na klupi', muscles: ['gluteusi', 'loza'], load: 'kg', anim: 'hip_thrust', note: '1 s zadrži gore, rebra dolje.' },
  nordic: { name: 'Nordijski pregib', muscles: ['loza'], load: 'none', anim: 'nordic', note: 'Pete ispod šipke Smitha; spuštaj se što sporije, rukama se uhvati i odgurni gore.' },
  sl_rdl: { name: 'Rumunjsko mrtvo na jednoj nozi', muscles: ['loza', 'gluteusi'], load: 'kg', side: 'nozi', anim: 'sl_rdl', note: 'Bučica u suprotnoj ruci, lagana težina, ravna leđa.' },
  sissy_squat: { name: 'Sissy squat', muscles: ['kvadriceps'], load: 'bw', anim: 'sissy_squat', note: 'Drži se za rack. Na prstima, koljena daleko naprijed, tijelo ravno od koljena do glave.' },
  patrick_stepup: { name: 'Patrick step-up', muscles: ['kvadriceps'], load: 'bw', side: 'nozi', anim: 'step_down', note: 'Stojiš jednom nogom na niskoj stepenici, drugom polako dotakneš petom pod ispred; koljeno ide preko prstiju.' },
  leg_curl: { name: 'Leg curl', muscles: ['loza'], load: 'kg', anim: 'leg_curl', note: 'Spuštanje 3 s.' },
  hyperext_glute: { name: 'Hiperekstenzije, verzija za gluteus', muscles: ['gluteusi', 'loza'], load: 'bw', anim: 'hyperext', note: 'Ruke na prsima, stisni gluteus, ne izvijaj leđa.' },
  calf_raise_bigtoe: { name: 'Big toe calf raise na Smithu', muscles: ['listovi'], load: 'kg', anim: 'calf_raise', note: 'Gore pritisni kroz palac, ne kroz mali prst; 2 s zadrži gore.' },

  // Srijeda
  med_slam: { name: 'Udarac medicinkom o pod (slam)', muscles: ['core', 'leda'], load: 'kg', anim: 'slam', note: 'Eksplozivno, cijelim tijelom.' },
  pullup: { name: 'Zgibovi, nathvat', muscles: ['leda', 'biceps'], load: 'bw', anim: 'pullup', note: 'Puni pokret: ruke ispružene dolje, brada iznad šipke.' },
  neg_pullup: { name: 'Negativni zgibovi', muscles: ['leda', 'biceps'], load: 'bw', anim: 'pullup_negative', note: 'Skoči gore, spuštaj se 5 s.' },
  db_row: { name: 'Veslanje bučicom jednom rukom', muscles: ['leda', 'biceps'], load: 'kg', side: 'ruci', anim: 'db_row', note: 'Lakat prema kuku, ne rotiraj trup.' },
  seated_cable_row: { name: 'Veslanje na sajli sjedeći', muscles: ['leda', 'biceps'], load: 'kg', anim: 'cable_row', note: 'Prsa naprijed, stisni lopatice 1 s.' },
  lat_pulldown_close: { name: 'Lat pulldown, uži hvat', muscles: ['leda', 'biceps'], load: 'kg', anim: 'lat_pulldown', note: 'Stani 1 s dolje.' },
  face_pull: { name: 'Face pull na sajli', muscles: ['ramena', 'leda'], load: 'kg', anim: 'face_pull', note: 'Laktovi visoko, vuci prema čelu.' },
  rear_delt_fly: { name: 'Odručenje u pretklonu (stražnja ramena)', muscles: ['ramena'], load: 'kg', anim: 'rear_delt', note: 'Lagane bučice, bez zamaha.' },
  incline_curl: { name: 'Pregib bučicama na kosoj klupi', muscles: ['biceps'], load: 'kg', anim: 'curl', note: 'Ruke vise iza tijela, puno istezanje bicepsa.' },
  hammer_curl: { name: 'Čekić pregib', muscles: ['biceps'], load: 'kg', anim: 'curl', note: 'Laktovi uz tijelo.' },

  // Četvrtak
  skater_bound: { name: 'Bočni skokovi (skater bound)', muscles: ['gluteusi', 'aduktori'], load: 'none', side: 'strani', anim: 'skater', note: 'Doskok na jednu nogu, zadrži 1 s.' },
  broad_jump: { name: 'Skok u dalj iz mjesta', muscles: ['gluteusi', 'kvadriceps'], load: 'none', anim: 'broad_jump', note: 'Jedan skok, mekan doskok.' },
  med_rot_throw: { name: 'Rotacijsko bacanje medicinke u zid', muscles: ['core'], load: 'kg', side: 'strani', anim: 'rot_throw', note: 'Snaga ide iz kukova, ne iz ruku.' },
  bulgarian: { name: 'Bugarski čučanj s bučicama', muscles: ['kvadriceps', 'gluteusi'], load: 'kg', side: 'nozi', anim: 'bulgarian', note: 'Trup blago naprijed, koljeno prati prste.' },
  atg_split: { name: 'ATG split squat', muscles: ['kvadriceps', 'aduktori'], load: 'bw', side: 'nozi', anim: 'atg_split', note: 'Stražnje koljeno do poda, prednje koljeno daleko preko prstiju, peta ostaje na podu.' },
  poliquin_stepup: { name: 'Poliquin step-up', muscles: ['kvadriceps'], load: 'bw', side: 'nozi', anim: 'step_down', note: 'Peta radne noge na podignutoj ploči (5–10 cm); polako se spuštaš, koljeno preko prstiju.' },
  lunge_iso: { name: 'Lunge iso (zadržaj iskoraka)', muscles: ['kvadriceps', 'gluteusi'], load: 'bw', kind: 'time', side: 'nozi', anim: 'lunge_hold', note: 'Stražnje koljeno 2–3 cm od poda, trup uspravan.' },
  lateral_lunge: { name: 'Bočni iskorak s bučicom (goblet)', muscles: ['aduktori', 'gluteusi'], load: 'kg', side: 'strani', anim: 'lateral_lunge', note: 'Sjedni u kuk, druga noga ispružena.' },
  copenhagen: { name: 'Copenhagen plank', muscles: ['aduktori', 'core'], load: 'none', kind: 'time', side: 'strani', anim: 'copenhagen', note: 'Kukovi gore, tijelo ravno.' },
  adductor_machine: { name: 'Aduktor mašina', muscles: ['aduktori'], load: 'kg', anim: 'adductor', note: 'Vraćanje 3 s.' },
  floating_camel: { name: 'Floating camel squat', muscles: ['kvadriceps', 'listovi'], load: 'bw', anim: 'camel_squat', note: 'Klečiš, sjedaš prema petama, ali ne sjedneš skroz, pa se vratiš gore.' },
  sl_calf_bigtoe: { name: 'Big toe calf raise na jednoj nozi', muscles: ['listovi'], load: 'kg', side: 'nozi', anim: 'calf_raise', note: 'Na stepenici s bučicom, puni raspon, gore pritisni kroz palac.' },

  // Petak
  pullup_volume: { name: 'Zgibovi volumen (pothvat ili neutralni)', muscles: ['leda', 'biceps'], load: 'bw', anim: 'pullup', note: 'Serije po 3–4, nikad do otkaza.' },
  flat_db_press: { name: 'Potisak bučicama na ravnoj klupi', muscles: ['prsa', 'triceps'], load: 'kg', anim: 'bench_press', note: 'Duboko dolje, stisni prsa gore.' },
  chest_supported_row: { name: 'Veslanje bučicama na kosoj klupi (prsima oslonjen)', muscles: ['leda', 'biceps'], load: 'kg', anim: 'chest_row', note: 'Leđa potpuno rasterećena.' },
  chest_press_machine: { name: 'Mašina za prsa (chest press)', muscles: ['prsa', 'triceps'], load: 'kg', anim: 'machine_press', note: 'Kontrolirano, spuštanje 3 s.' },
  lat_pulldown_wide: { name: 'Lat pulldown, široki hvat', muscles: ['leda', 'biceps'], load: 'kg', anim: 'lat_pulldown', note: 'Vuci prema gornjem dijelu prsa.' },
  incline_db_fly: { name: 'Razvlačenje bučicama na kosoj klupi (fly)', muscles: ['prsa'], load: 'kg', anim: 'fly', note: 'Laktovi blago savijeni, puno istezanje.' },
  cable_pullover: { name: 'Pullover na sajli ravnim rukama', muscles: ['leda'], load: 'kg', anim: 'pullover', note: 'Osjeti široki leđni.' },

  // Full body
  leg_press: { name: 'Leg press', muscles: ['kvadriceps', 'gluteusi'], load: 'kg', anim: 'leg_press', note: 'Leđa čvrsto uz naslon, ne spuštaj toliko da se zdjelica odigne.' },

  // Subota
  arnold_press: { name: 'Arnold potisak sjedeći', muscles: ['ramena', 'triceps'], load: 'kg', anim: 'overhead_press', note: 'Rotiraj dlanove dok podižeš.' },
  cable_lateral: { name: 'Odručenje na sajli jednom rukom', muscles: ['ramena'], load: 'kg', side: 'ruci', anim: 'lateral_raise', note: 'Sajla ide iza tijela.' },
  chinup_light: { name: 'Zgibovi pothvatom, lagani', muscles: ['leda', 'biceps'], load: 'bw', anim: 'pullup', note: 'Otprilike pola maksimuma, savršen pokret.' },
  barbell_curl: { name: 'Pregib sa šipkom', muscles: ['biceps'], load: 'kg', anim: 'curl', note: 'Bez zamaha trupom.' },
  close_grip_bench: { name: 'Bench uskim hvatom', muscles: ['triceps', 'prsa'], load: 'kg', anim: 'bench_press', note: 'Laktovi uz tijelo.' },
  cable_curl: { name: 'Pregib na sajli', muscles: ['biceps'], load: 'kg', anim: 'curl', note: 'Stisni gore 1 s.' },
  db_overhead_ext: { name: 'Triceps ekstenzija iznad glave bučicom', muscles: ['triceps'], load: 'kg', anim: 'overhead_ext', note: 'Puno istezanje.' },
  tricep_pushdown_bar: { name: 'Triceps potisak na sajli, ravna ručka', muscles: ['triceps'], load: 'kg', anim: 'pushdown', note: 'Završni pump.' },
};

// Stavke popisa za odkvačiti (zagrijavanje, Blok koljena, core, mobilnost).
export const ITEMS = {
  // Zagrijavanje
  w_bike: { name: 'Lagano na biciklu ili veslačkom', anim: 'bike', how: 'Lagan tempo, samo da se tijelo zagrije.' },
  w_leg_swings: { name: 'Izbačaji nogu naprijed i bočno', anim: 'leg_swing', how: 'Opušteno, raspon postupno raste.' },
  w_wgs: { name: "World's greatest stretch", anim: 'wgs', how: 'Iskorak, lakat prema stopalu, pa rotacija ruke prema stropu.' },
  w_glute_bridge: { name: 'Glute bridge', anim: 'glute_bridge', how: 'Stisni gluteuse gore, rebra dolje.' },
  w_inchworm: { name: 'Inchworm', anim: 'inchworm', how: 'Rukama hodaj do skleka i natrag, noge što ravnije.' },
  w_band_circles: { name: 'Kruženje ramenima s trakom', anim: 'band_circle', how: 'Ruke ravne, traka ide iznad glave i iza leđa.' },
  w_pull_apart: { name: 'Razvlačenje trake (band pull-apart)', anim: 'pull_apart', how: 'Ruke ravne, stisni lopatice.' },
  w_scap_pullup: { name: 'Skapularni zgibovi', anim: 'scap_pullup', how: 'Visiš ravnih ruku i samo spuštaš i podižeš lopatice.' },

  // Blok koljena
  k_backward_walk: { name: 'Hodanje unatrag na traci', anim: 'walk_back', how: 'Nagib 5–10 %, sporo, cijelim stopalom.' },
  k_tke: { name: 'Ispružanje koljena s trakom', anim: 'tke', how: 'Traka iza koljena vezana za rack; ispruži koljeno do kraja i stisni 1 s.' },
  k_deep_knee: { name: 'Duboki pregib koljena s trakom', anim: 'atg_split', how: 'Traka iza koljena vuče naprijed; polako se spusti u duboki iskorak, koljeno ide preko prstiju.' },
  k_ankle_hops: { name: 'Ankle hops', anim: 'pogo', how: 'Brzi niski skokovi samo iz gležnjeva, koljena skoro ravna.' },
  k_grasshopper: { name: 'Dynamic grasshopper', anim: 'grasshopper', how: 'Iz skleka provuci nogu ispod tijela na suprotnu stranu, rotiraj kukove, vrati se.' },
  k_gorilla: { name: 'Gorilla push-up', anim: 'gorilla', how: 'Iz dubokog čučnja ruke na pod, prebaci se u sklek i natrag u čučanj.' },
  k_flossing: { name: 'Knee flossing (ako imaš floss traku)', anim: 'squat', how: 'Omotaj traku oko koljena, 10 dubokih čučnjeva, skini.' },

  // Core
  c_dead_bug: { name: 'Dead bug', anim: 'dead_bug', how: 'Donji dio leđa stalno na podu.' },
  c_hollow: { name: 'Hollow hold', anim: 'hollow', how: 'Rebra dolje, noge nisko, donji dio leđa uz pod.' },
  c_side_plank: { name: 'Bočni plank', anim: 'side_plank', how: 'Tijelo u ravnoj liniji.' },
  c_pallof: { name: 'Pallof press na sajli', anim: 'pallof', how: 'Ne dopusti da te sajla zarotira.' },
  c_reverse_crunch: { name: 'Obrnuti trbušnjaci na kosoj klupi', anim: 'reverse_crunch', how: 'Podigni zdjelicu, polako spuštaj.' },
  c_bird_dog: { name: 'Bird dog s 5 s zadržaja', anim: 'bird_dog', how: 'Leđa mirna, ruka i noga u liniji.' },
  c_hanging_leg_raise: { name: 'Viseće podizanje nogu', anim: 'hanging_leg_raise', how: 'Bez ljuljanja, zdjelica se podiže.' },
  c_mcgill_curlup: { name: 'McGill curl-up s 10 s zadržaja', anim: 'curl_up', how: 'Štiti donja leđa: jedna noga savijena, ruke ispod križa.' },
  c_farmers: { name: "Farmer's walk s teškim bučicama", anim: 'farmers', how: 'Hodaj naprijed-natrag, trup čvrst, ramena dolje.' },
  c_woodchop: { name: 'Sječa drva na sajli (woodchop)', anim: 'woodchop', how: 'Rotacija iz kukova, ruke ravne.' },
  c_incline_crunch_rot: { name: 'Trbušnjaci na kosoj klupi s rotacijom', anim: 'crunch', how: 'Polako gore i dolje, naizmjence strane.' },
  c_plank: { name: 'Plank', anim: 'plank', how: 'Stisni gluteuse i trbuh.' },
  c_hanging_knee_rot: { name: 'Viseće podizanje koljena s rotacijom', anim: 'hanging_knee', how: 'Koljena prema laktu, naizmjence strane.' },
  c_side_plank_hip: { name: 'Bočni plank s podizanjem kuka', anim: 'side_plank', how: 'Kontrolirano gore-dolje.' },

  // Mobilnost (Blok K i dodaci)
  m_9090: { name: '90/90 kukovi', anim: 'hip_9090', how: '8 prebacivanja s jedne strane na drugu, pa zadrži.' },
  m_frog: { name: 'Žablji položaj (frog stretch)', anim: 'frog', how: 'Ljuljaš se naprijed-natrag.' },
  m_elephant: { name: 'Elephant walk', anim: 'elephant', how: 'Ruke na podu, noge ravne; naizmjence savijaš jedno koljeno i ispružaš drugo.' },
  m_seated_gm: { name: 'Seated good morning', anim: 'seated_gm', how: 'Sjediš raširenih nogu, leđa ravna, pretklon samo iz kukova.' },
  m_pike_pulse: { name: 'Pike pulse', anim: 'pike_pulse', how: 'Sjediš ispruženih nogu, ruke kraj koljena, kratko podižeš stopala od poda.' },
  m_couch: { name: 'Couch stretch', anim: 'couch', how: 'Koljeno uz klupu ili zid, stisni gluteus.' },
  m_side_split: { name: 'Bočna špaga uz oslonac rukama', anim: 'side_split', how: 'Svaki tjedan malo šire.' },
  m_thoracic_ext: { name: 'Izvijanje grudnog dijela preko klupe', anim: 'thoracic_ext', how: '10 polaganih izvijanja preko valjka ili klupe.' },
  m_chest_stretch: { name: 'Istezanje prsa uz rack', anim: 'chest_stretch', how: 'Podlaktica uz stup, okreni trup od ruke.' },
  m_pigeon: { name: 'Golub (pigeon)', anim: 'pigeon', how: 'Prednja potkoljenica poprijeko, kukovi ravno.' },
  m_calf_stretch: { name: 'Istezanje listova uz stepenicu', anim: 'calf_stretch', how: 'Peta ispod stepenice, koljeno ravno.' },
  m_dead_hang: { name: 'Visenje na šipci', anim: 'dead_hang', how: 'Opusti ramena i kralježnicu.' },
  m_lat_stretch: { name: 'Istezanje širokog leđnog (položaj djeteta)', anim: 'child_pose', how: 'Ruke ukoso u stranu, sjedni na pete.' },
  m_cossack: { name: 'Kozački čučanj', anim: 'cossack', how: 'Polako, peta ostaje na podu.' },
  m_deep_squat: { name: 'Duboki čučanj, laktovi između koljena', anim: 'deep_squat', how: 'Laktovi guraju koljena van.' },
  m_thoracic_rot: { name: 'Rotacija grudnog dijela u bočnom ležanju', anim: 'thoracic_rot', how: 'Koljena zajedno, ruka ide u luk na drugu stranu.' },
  m_pnf: { name: 'PNF za lože i aduktore', anim: 'seated_gm', how: '5 s stiskaj mišić protiv otpora, opusti se, udeži 15 s; 3 puta.' },
};
