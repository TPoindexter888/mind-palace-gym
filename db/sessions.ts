import { getDb } from "./index";

export type Session = {
  id: number;
  plan_id: number | null;
  date: string;
  duration_minutes: number | null;
  notes: string | null;
};

export type SessionSet = {
  id: number;
  session_id: number;
  exercise_id: number;
  set_number: number;
  reps: number;
  weight: number;
  is_pr: number;
  exercise_name: string;
  unit: string;
};

export async function createSession(
  planId: number | null,
  date: string,
): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    "INSERT INTO sessions (plan_id, date) VALUES (?, ?)",
    planId,
    date,
  );
  return result.lastInsertRowId;
}

export async function getSessionById(id: number): Promise<Session | null> {
  const db = await getDb();
  return db.getFirstAsync<Session>("SELECT * FROM sessions WHERE id = ?", id);
}

export async function getSetsForSession(
  sessionId: number,
): Promise<SessionSet[]> {
  const db = await getDb();
  return db.getAllAsync<SessionSet>(
    `SELECT sets.*, exercises.name AS exercise_name, exercises.unit AS unit
     FROM sets
     JOIN exercises ON exercises.id = sets.exercise_id
     WHERE sets.session_id = ?
     ORDER BY sets.id`,
    sessionId,
  );
}

export async function logSet(
  sessionId: number,
  exerciseId: number,
  setNumber: number,
  reps: number,
  weight: number,
) {
  const db = await getDb();
  await db.runAsync(
    "INSERT INTO sets (session_id, exercise_id, set_number, reps, weight, is_pr) VALUES (?, ?, ?, ?, ?, 0)",
    sessionId,
    exerciseId,
    setNumber,
    reps,
    weight,
  );
}

export async function markSessionExerciseAsPr(
  sessionId: number,
  exerciseId: number,
) {
  const db = await getDb();
  await db.runAsync(
    "UPDATE sets SET is_pr = 1 WHERE session_id = ? AND exercise_id = ?",
    sessionId,
    exerciseId,
  );
}

export type SessionSummary = {
  id: number;
  date: string;
  plan_name: string | null;
  total_sets: number;
  pr_count: number | null;
};

export async function getAllSessions(): Promise<SessionSummary[]> {
  const db = await getDb();
  return db.getAllAsync<SessionSummary>(
    `SELECT
       sessions.id,
       sessions.date,
       workout_plans.name AS plan_name,
       COUNT(sets.id) AS total_sets,
       SUM(sets.is_pr) AS pr_count
     FROM sessions
     LEFT JOIN workout_plans ON workout_plans.id = sessions.plan_id
     LEFT JOIN sets ON sets.session_id = sessions.id
     GROUP BY sessions.id
     ORDER BY sessions.date DESC, sessions.id DESC`,
  );
}
