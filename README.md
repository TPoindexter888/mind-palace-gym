# Mind Palace — Gym Room

A workout tracking app built with Expo (React Native) and TypeScript.

## Features (v1 scope)

- **Exercise library** — create, edit, and delete exercises
- **Workout plans** — build named plans with target sets/reps per exercise
- **Session logging** — log sets, reps, and weight against a plan or freestyle
- **PR detection** — automatically flags a new personal record on each set
- **History** — browse past sessions and their details

See [BLUEPRINT.md](./BLUEPRINT.md) for the full v1 scope and data model.

## Stack

- [Expo SDK 54](https://docs.expo.dev/versions/v54.0.0/) (React Native) + TypeScript
- Expo Router (file-based routing)
- expo-sqlite for local storage

## Getting started

Install dependencies and start the dev server:

```bash
npm install
npm start
```

Then press `a` for Android, `i` for iOS, or `w` for web, or scan the QR code with Expo Go.

## Project structure

- `app/` — screens (Expo Router file-based routing)
- `db/` — SQLite schema and data-access helpers (all DB access goes through these)
- `components/` — shared UI components
