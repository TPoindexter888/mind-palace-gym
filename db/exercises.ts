import { getDb } from './index';

export type Exercise = {
  id: number;
  name: string;
  category: string | null;
  unit: string;
  created_at: string;
};

export async function getExercises(): Promise<Exercise[]> {
  const db = await getDb();
  return db.getAllAsync<Exercise>('SELECT * FROM exercises ORDER BY name');
}

export async function addExercise(name: string, category: string, unit: string) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO exercises (name, category, unit) VALUES (?, ?, ?)',
    name, category, unit
  );
}

export async function updateExercise(id: number, name: string, category: string, unit: string) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE exercises SET name = ?, category = ?, unit = ? WHERE id = ?',
    name, category, unit, id
  );
}

export async function deleteExercise(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM exercises WHERE id = ?', id);
}