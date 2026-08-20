import { getDb } from "./index";

export type Exercise = {
  id: number;
  name: string;
  category: string | null;
  unit: string;
  created_at: string;
};

export async function getExercises(): Promise<Exercise[]> {
  const db = await getDb();
  return db.getAllAsync<Exercise>("SELECT * FROM exercises ORDER BY name");
}

export async function addExercise(
  name: string,
  category: string,
  unit: string,
) {
  const db = await getDb();
  await db.runAsync(
    "INSERT INTO exercises (name, category, unit) VALUES (?, ?, ?)",
    name,
    category,
    unit,
  );
}

export async function updateExercise(
  id: number,
  name: string,
  category: string,
  unit: string,
) {
  const db = await getDb();
  await db.runAsync(
    "UPDATE exercises SET name = ?, category = ?, unit = ? WHERE id = ?",
    name,
    category,
    unit,
    id,
  );
}

export async function deleteExercise(id: number) {
  const db = await getDb();
  await db.runAsync("DELETE FROM exercises WHERE id = ?", id);
}

export async function getBestAvgRepsAtWeight(
  exerciseId: number,
  weight: number,
  excludeSessionId: number,
): Promise<number | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ bestAvg: number | null }>(
    `SELECT MAX(sessionAvg) as bestAvg FROM (
       SELECT AVG(reps) as sessionAvg
       FROM sets
       WHERE exercise_id = ? AND weight = ? AND session_id != ?
       GROUP BY session_id
     )`,
    exerciseId,
    weight,
    excludeSessionId,
  );
  return row?.bestAvg ?? null;
}
