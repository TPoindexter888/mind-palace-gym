import { getDb } from "./index";

export type WorkoutPlan = {
  id: number;
  name: string;
  notes: string | null;
};

export type PlanExercise = {
  id: number;
  plan_id: number;
  exercise_id: number;
  target_sets: number | null;
  target_reps: number | null;
  order_index: number | null;
  exercise_name: string;
  unit: string;
};

export async function getPlans(): Promise<WorkoutPlan[]> {
  const db = await getDb();
  return db.getAllAsync<WorkoutPlan>(
    "SELECT * FROM workout_plans ORDER BY name",
  );
}

export async function getPlanById(id: number): Promise<WorkoutPlan | null> {
  const db = await getDb();
  return db.getFirstAsync<WorkoutPlan>(
    "SELECT * FROM workout_plans WHERE id = ?",
    id,
  );
}

export async function createPlan(name: string, notes: string): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    "INSERT INTO workout_plans (name, notes) VALUES (?, ?)",
    name,
    notes,
  );
  return result.lastInsertRowId;
}

export async function deletePlan(id: number) {
  const db = await getDb();
  await db.runAsync("DELETE FROM plan_exercises WHERE plan_id = ?", id);
  await db.runAsync("DELETE FROM workout_plans WHERE id = ?", id);
}

export async function getPlanExercises(
  planId: number,
): Promise<PlanExercise[]> {
  const db = await getDb();
  return db.getAllAsync<PlanExercise>(
    `SELECT plan_exercises.*, exercises.name AS exercise_name, exercises.unit AS unit
     FROM plan_exercises
     JOIN exercises ON exercises.id = plan_exercises.exercise_id
     WHERE plan_exercises.plan_id = ?
     ORDER BY plan_exercises.order_index`,
    planId,
  );
}

export async function addExerciseToPlan(
  planId: number,
  exerciseId: number,
  targetSets: number,
  targetReps: number,
  orderIndex: number,
) {
  const db = await getDb();
  await db.runAsync(
    "INSERT INTO plan_exercises (plan_id, exercise_id, target_sets, target_reps, order_index) VALUES (?, ?, ?, ?, ?)",
    planId,
    exerciseId,
    targetSets,
    targetReps,
    orderIndex,
  );
}

export async function removePlanExercise(planExerciseId: number) {
  const db = await getDb();
  await db.runAsync("DELETE FROM plan_exercises WHERE id = ?", planExerciseId);
}
