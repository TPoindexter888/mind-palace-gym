@AGENTS.md

# Mind Palace — Gym Room

## Stack
Expo SDK 54 (React Native) + TypeScript, Expo Router, expo-sqlite, Zustand, NativeWind, victory-native.

## Conventions
- Functional components only, no class components.
- All DB access goes through /db/*.ts helper functions — no raw SQL in components.
- Screens live in /app (Expo Router file-based routing).
- Shared UI components in /components.
- Keep components under ~150 lines; extract subcomponents past that.

## Current focus
Building the v1 feature set: exercise library, workout plans, session logging,
PR detection, progress graphs. See BLUEPRINT.md for full scope — do not add
features outside v1 scope without asking first.