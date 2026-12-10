# DeepFake Shield

[![Tests](https://github.com/ajwakh/deepfake-shield/actions/workflows/tests.yml/badge.svg)](https://github.com/ajwakh/deepfake-shield/actions/workflows/tests.yml)

DeepFake Shield checks whether a face in an uploaded photo or short video looks manipulated. A signed-in user uploads a file and gets one of three labels (**Real**, **Uncertain** or **Likely Fake**), a score from 0% to 100%, a plain-language explanation, a per-frame chart for videos and a downloadable PDF report. Admins manage accounts, watch usage statistics, read audit logs and choose the active detection model.

**A result is an estimate, not proof.**

## Demo

- **Demo video:** [Watch the walkthrough](DEMO_VIDEO_LINK)
- **Live site:** [LIVE_SITE_LINK](LIVE_SITE_LINK)

## Demo accounts

Both accounts use the password `demo-pass-1234`. They are created by the seed data (`python -m app.seed` or `database/seed.sql`) and exist for local use and review only.

| Role | Email | Can do |
|---|---|---|
| User | `user@example.test` | Scan photos and videos, view results, download reports, manage own history |
| Admin | `admin@example.test` | Everything a user can, plus the Admin area: statistics, users, logs, model versions |

## How it works

```
Browser (React, Vercel)  --HTTPS + JWT-->  API (FastAPI, Render)  -->  MySQL
                                              |
                                              +--> detection engine (OpenCV face crops + ONNX model)
```

1. The web app checks the file's type and size, then uploads it to `POST /api/scans`.
2. The API checks the file again, stores it under a random name and answers `202` with a scan id.
3. A background job finds the face, scores it with the active model (16 frames for a video), saves the result and deletes the original.
4. The web app polls the scan every 2 seconds and shows the result as soon as it is ready.

## Setup

Requirements: **Node.js 20+**, **Python 3.11+**. MySQL 8 is optional locally (SQLite works for trying things out).

### 1. API

```
cd api
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # Windows: copy .env.example .env
```

Edit `api/.env`:

- `DATABASE_URL=sqlite:///./dev.db` (or your MySQL URL)
- `JWT_SECRET=` the output of `python -c "import secrets; print(secrets.token_urlsafe(48))"`

Then load the demo data and start the API:

```
python -m app.seed
python -m uvicorn app.main:app --reload
```

The API runs at http://localhost:8000 (interactive docs at http://localhost:8000/docs).

### 2. Web app

In a second terminal:

```
cd web
npm install
cp .env.example .env               # Windows: copy .env.example .env
```

Edit `web/.env` and set `VITE_USE_MOCKS=false` to use the real API (or leave it `true` to run the web app alone against the built-in mock API). Then:

```
npm run dev
```

Open http://localhost:5173 and sign in with a demo account.

## Tests

| Part | Tool | Command | Current result |
|---|---|---|---|
| Web app | Vitest + Testing Library | `cd web && npm run test:run` | 63 passed |
| Web lint | ESLint | `cd web && npm run lint` | 0 errors |
| API | pytest | `cd api && python -m pytest` | 49 passed |

Both suites run on every push in GitHub Actions. The full list of test cases for both roles, with results, is in [docs/test-plan.md](docs/test-plan.md).

## Quality and accessibility

- **Error boundary:** a render error in any page shows a friendly message and keeps the navigation working (`web/src/components/ErrorBoundary.jsx`).
- **Lazy admin pages:** the admin area is split into its own bundles and only downloaded by admins (`web/src/App.jsx`).
- **Screen readers:** scan progress, errors and results are announced through `aria-live` regions, and every form field has a label (checked by `web/src/a11y.test.jsx`).

## Documentation

| Document | Contents |
|---|---|
| [docs/requirements.md](docs/requirements.md) | Roles, modules and functional requirements |
| [docs/api-contract.md](docs/api-contract.md) | Every API route, request and response |
| [docs/security.md](docs/security.md) | XSS, tokens, uploads, CORS and privacy |
| [docs/test-plan.md](docs/test-plan.md) | Test cases and results for both roles |
| [docs/user-manual.md](docs/user-manual.md) | How to use the app |
| [docs/admin-manual.md](docs/admin-manual.md) | How to run the admin area |
| [docs/deployment.md](docs/deployment.md) | Vercel, Render, environment variables and the database |
| [model/model-card.md](model/model-card.md) | The detection model, its data and its limits |

## Repository layout

- `web/` React app (Vite, Tailwind, TanStack Query, React Router)
- `api/` FastAPI service, detection engine and tests
- `model/` training notebook, metrics and model card
- `database/` MySQL schema and seed data
- `docs/` requirements, API contract, security, test plan, manuals, deployment
- `.github/workflows/` continuous integration
- `render.yaml` Render Blueprint for the API

## Environment variables

Copy each `.env.example` to `.env` and fill in your own values. Never commit `.env`. All variables are explained in [docs/deployment.md](docs/deployment.md#4-environment-variables).
