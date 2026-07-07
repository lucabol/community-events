# Community Events

A small React + TypeScript event discovery board for a local community group.
This app is the public browser for the `lucabol/neighborhood-api` events API.

## Getting started

```bash
npm install
npm run dev
```

By default the app talks to `http://localhost:3000`. To point it at a
different API host, create a local `.env.local` file:

```dotenv
VITE_API_BASE_URL=http://localhost:3000
```

For local development, start `lucabol/neighborhood-api` first, then run this
frontend. The app fetches public events from `GET /events` and submits RSVPs to
`POST /rsvps`.

## Useful scripts

- `npm run build` checks TypeScript and builds the Vite app.
- `npm test` runs the unit tests.

## Demo purpose

This repository is intentionally small and includes a few realistic issues for Copilot agents to fix independently: search behavior, accessibility, date filtering, and UI state handling.
