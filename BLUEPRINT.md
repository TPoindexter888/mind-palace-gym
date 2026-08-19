# Phase 1 — Gym Room (v1 scope)

## In scope
- Exercise library: create/edit/delete exercises (name, category, unit)
- Workout plans: named list of exercises with target sets/reps
- Session logging: pick a plan or freestyle, log sets/reps/weight per exercise
- PR tracking: auto-detect and flag a new personal record on each set logged
- Progress graphs: weight lifted over time per exercise, workouts/week, volume over time
- Home dashboard: this week's summary, quick "start workout" button

## Out of scope for v1
- Social features
- Wearable integration
- AI-generated plans
- Nutrition tracking

## Data model
- exercises: id, name, category, unit (lbs/kg/bodyweight/time), created_at
- workout_plans: id, name, notes
- plan_exercises: plan_id, exercise_id, target_sets, target_reps, order
- sessions: id, plan_id (nullable, freestyle), date, duration_minutes, notes
- sets: id, session_id, exercise_id, set_number, reps, weight, is_pr (boolean)

## Build order
1. SQLite schema + db.ts helper
2. Exercise library screen (CRUD)
3. Workout plan builder
4. Log a session (core screen)
5. PR detection logic
6. History screen
7. Progress graphs
8. Home dashboard
9. Polish pass (empty states, loading states, icon/splash)