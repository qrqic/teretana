// Supabase izvedba spremišta. Isto sučelje kao memory.js.
import { SUPABASE_URL, SUPABASE_KEY, OWNER_EMAIL, SUPABASE_JS } from '../config.js';

export async function createSupabaseStore() {
  const { createClient } = await import(SUPABASE_JS);
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: 'teretana-auth' },
  });

  const check = ({ data, error }) => {
    if (error) throw new Error(error.message);
    return data;
  };

  const flattenDate = (rows) => rows.map(({ workouts, ...s }) => ({ ...s, date: workouts?.date }));

  return {
    mode: 'supabase',

    async needsPin() {
      const { data } = await sb.auth.getSession();
      return !data.session;
    },

    async unlock(pin) {
      const { error } = await sb.auth.signInWithPassword({ email: OWNER_EMAIL, password: pin });
      return !error;
    },

    async listWorkouts(from, to) {
      return check(await sb.from('workouts').select('*').gte('date', from).lte('date', to).order('date'));
    },

    async getWorkout(id) {
      const [w, s, c] = await Promise.all([
        sb.from('workouts').select('*').eq('id', id).maybeSingle(),
        sb.from('set_logs').select('*').eq('workout_id', id),
        sb.from('checklist_logs').select('*').eq('workout_id', id),
      ]);
      const workout = check(w);
      if (!workout) return null;
      return { workout, sets: check(s), checklist: check(c) };
    },

    async findInProgress() {
      const rows = check(await sb.from('workouts').select('*').eq('status', 'in_progress').order('started_at', { ascending: false }).limit(1));
      return rows[0] ?? null;
    },

    async createWorkout(fields) {
      return check(await sb.from('workouts').insert(fields).select().single());
    },

    async updateWorkout(id, patch) {
      return check(await sb.from('workouts').update(patch).eq('id', id).select().single());
    },

    async deleteWorkout(id) {
      check(await sb.from('workouts').delete().eq('id', id));
    },

    async saveSet(workoutId, set) {
      const row = { ...set, workout_id: workoutId, logged_at: new Date().toISOString() };
      return check(await sb.from('set_logs').upsert(row, { onConflict: 'workout_id,exercise_id,set_index' }).select().single());
    },

    async saveChecklist(workoutId, block, itemId, done) {
      check(await sb.from('checklist_logs').upsert({ workout_id: workoutId, block, item_id: itemId, done }, { onConflict: 'workout_id,block,item_id' }));
    },

    async lastSetsFor(exerciseIds, excludeWorkoutId) {
      let q = sb.from('set_logs').select('*').in('exercise_id', exerciseIds).eq('skipped', false).order('logged_at', { ascending: false }).limit(600);
      if (excludeWorkoutId) q = q.neq('workout_id', excludeWorkoutId);
      const rows = check(await q);
      const out = new Map();
      for (const exId of exerciseIds) {
        const mine = rows.filter((r) => r.exercise_id === exId);
        if (!mine.length) continue;
        const wid = mine[0].workout_id;
        out.set(exId, mine.filter((r) => r.workout_id === wid).sort((a, b) => a.set_index - b.set_index));
      }
      return out;
    },

    async listSets(from, to) {
      const rows = check(await sb.from('set_logs').select('*, workouts!inner(date)').gte('workouts.date', from).lte('workouts.date', to).limit(10000));
      return flattenDate(rows);
    },

    async exportAll() {
      const [w, s, c] = await Promise.all([
        sb.from('workouts').select('*').order('date'),
        sb.from('set_logs').select('*').limit(50000),
        sb.from('checklist_logs').select('*').limit(50000),
      ]);
      return { workouts: check(w), sets: check(s), checklist: check(c) };
    },
  };
}
