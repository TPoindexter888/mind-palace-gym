# Mind Palace: Gym Room

A mobile workout tracker for planning workouts, logging sets and spotting personal records. It's built with React Native and TypeScript, and stores everything in a local SQLite database.

This is the first "room" of Mind Palace, a larger app that is still in development.

## Features

- **Exercise library:** add, edit and delete exercises
- **Workout plans:** build named plans from the library
- **Workout logging:** follow a plan or train freestyle, recording reps and weight for each set
- **Personal records:** get an alert when your average reps at a weight beat your past sessions
- **Weight suggestions:** get told to go heavier when you beat a plan's rep target
- **History:** browse past workouts and the sets in each one

Progress charts and a home dashboard are planned. See [BLUEPRINT.md](./BLUEPRINT.md) for the full scope.

## Database design

Five related tables hold all the app's data:

| Table | What it stores | Links to |
| --- | --- | --- |
| `exercises` | Exercise name, category and unit | |
| `workout_plans` | Plan name and notes | |
| `plan_exercises` | Target sets and reps for each exercise in a plan | `workout_plans`, `exercises` |
| `sessions` | Date, duration and notes for each workout | `workout_plans` (empty for freestyle) |
| `sets` | Reps, weight and personal-record flag for each set | `sessions`, `exercises` |

All SQL lives in the `db/` folder, so screens call functions instead of writing queries. User input always goes in as query parameters.

Personal records come from a nested query. It averages the reps in each past session at the same weight, then takes the best average to compare with today's:

```sql
SELECT MAX(sessionAvg) AS bestAvg FROM (
  SELECT AVG(reps) AS sessionAvg
  FROM sets
  WHERE exercise_id = ? AND weight = ? AND session_id != ?
  GROUP BY session_id
)
```

## Built with

- React Native 0.81 and Expo SDK 54
- TypeScript in strict mode
- Expo Router for navigation
- SQLite through `expo-sqlite`

## Run it yourself

You need Node.js 20 or later, plus the Expo Go app or an Android or iOS emulator.

```bash
npm install
npm start
```

Scan the QR code with Expo Go, or press `a` for Android or `i` for iOS.

## Project structure

| Folder | What's in it |
| --- | --- |
| `app/` | Screens, one file per route |
| `db/` | Database schema and query functions |
| `assets/` | App icons and splash screen |

## Known limitations

- Deleting an exercise leaves its past sets in the database, because SQLite foreign-key checks aren't switched on yet.
- There are no automated tests yet.
