# AGENTS.md

## Cursor Cloud specific instructions

GSP Skill Spark+ is a client-only React 18 + Vite + TypeScript single-page app for team skill assessment (sibling of `growth-skill-pro`). Data is persisted in the browser `localStorage`; no backend is required to run it.

- Run dev server: `npm run dev` (Vite, serves on port `4001`, configured in `vite.config.ts`). Open `http://localhost:4001/`.
- Known pre-existing issues (NOT environment problems):
  - `npm run lint` reports pre-existing code errors (unused vars, `no-useless-catch`, `no-explicit-any`).
  - `npm run build` fails on pre-existing strict TypeScript errors (TS6133 unused declarations). Use `npm run dev` for local development; the dev server runs fine despite these.
