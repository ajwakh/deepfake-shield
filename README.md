# DeepFake Shield

Checks whether a face in an uploaded image or short video looks manipulated.

## Setup

Requires Node.js 20 or newer. These are the exact commands to install and run the web app:

```
cd web
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

## Lint

```
cd web
npm run lint
```

## Environment variables

Copy `web/.env.example` to `web/.env` and fill in your own values. Never commit `.env`.

## Repository layout

- `web/` React app (Vite, Tailwind)
- `api/` FastAPI service and the detection engine
- `model/` training and evaluation notebooks
- `database/` schema and seed files
- `docs/` requirements, contract, diagrams