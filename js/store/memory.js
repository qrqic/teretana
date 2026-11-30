// Lokalna izvedba spremišta (testovi i demo način, ?demo=1). Isto sučelje kao supabase.js.

const KEY = 'teretana-demo-v1';

function uid() {
  return globalThis.crypto?.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function createMemoryStore({ storage = globalThis.localStorage, seed = null } = {}) {
  let db = load();

  function load() {
    if (seed) return structuredClone(seed);
    try {
      const raw = storage?.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* prazno */ }
    return { workouts: [], sets: [], checklist: [] };
  }

  function save() {
    try { storage?.setItem(KEY, JSON.stringify(db)); } catch { /* bez spremanja */ }
  }

  const byId = (id) => db.workouts.find((w) => w.id === id);
  const withDate = (s) => ({ ...s, date: byId(s.workout_id)?.date });

  return {
    mode: 'memory',
    async needsPin() { return false; },
    async unlock() { return true; },

    async listWorkouts(from, to) {
      return db.workouts.filter((w) => w.date >= from && w.date <= to).sort((a, b) => (a.date < b.date ? -1 : 1));
    },

    async getWorkout(id) {
      const workout = byId(id);
      if (!workout) return null;
      return {
        workout: { ...workout },
        sets: db.sets.filter((s) => s.workout_id === id).map((s) => ({ ...s })),
        checklist: db.checklist.filter((c) => c.workout_id === id).map((c) => ({ ...c })),
      };
    },

    async findInProgress() {
      const list = db.workouts.filter((w) => w.status === 'in_progress');
      list.sort((a, b) => (a.started_at < b.started_at ? 1 : -1));
      return list[0] ? { ...list[0] } : null;
    },

    async createWorkout(fields) {
      const w = {
        id: uid(),
        status: 'in_progress',
        manual: false,
        planned_sets: 0,
        done_sets: 0,
        current_step: 0,
        duration_sec: null,
        started_at: null,
        finished_at: null,
        created_at: new Date().toISOString(),
        ...fields,
      };
      db.workouts.push(w);
      save();
      return { ...w };
    },

    async updateWorkout(id, patch) {
      const w = byId(id);
      if (!w) throw new Error('Trening ne postoji');
      Object.assign(w, patch);
      save();
      return { ...w };
    },

    async deleteWorkout(id) {
      db.workouts = db.workouts.filter((w) => w.id !== id);
      db.sets = db.sets.filter((s) => s.workout_id !== id);
      db.checklist = db.checklist.filter((c) => c.workout_id !== id);
      save();
    },

    async saveSet(workoutId, set) {
      let row = db.sets.find((s) => s.workout_id === workoutId && s.exercise_id === set.exercise_id && s.set_index === set.set_index);
      if (row) Object.assign(row, set, { logged_at: new Date().toISOString() });
      else {
        row = { id: uid(), workout_id: workoutId, logged_at: new Date().toISOString(), ...set };
        db.sets.push(row);
      }
      save();
      return { ...row };
    },

    async saveChecklist(workoutId, block, itemId, done) {
      let row = db.checklist.find((c) => c.workout_id === workoutId && c.block === block && c.item_id === itemId);
      if (row) row.done = done;
      else db.checklist.push({ id: uid(), workout_id: workoutId, block, item_id: itemId, done });
      save();
    },

    async lastSetsFor(exerciseIds, excludeWorkoutId) {
      const out = new Map();
      for (const exId of exerciseIds) {
        const rows = db.sets
          .filter((s) => s.exercise_id === exId && !s.skipped && s.workout_id !== excludeWorkoutId)
          .sort((a, b) => (a.logged_at < b.logged_at ? 1 : -1));
        if (!rows.length) continue;
        const wid = rows[0].workout_id;
        out.set(exId, rows.filter((s) => s.workout_id === wid).sort((a, b) => a.set_index - b.set_index));
      }
      return out;
    },

    async listSets(from, to) {
      return db.sets.map(withDate).filter((s) => s.date && s.date >= from && s.date <= to);
    },

    async exportAll() {
      return structuredClone(db);
    },
  };
}
