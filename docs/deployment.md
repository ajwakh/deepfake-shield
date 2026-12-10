# DeepFake Shield: Deployment

The system has three parts, each hosted separately:

| Part | Folder | Host |
|---|---|---|
| Web app (React, Vite) | `web/` | Vercel |
| API (FastAPI) | `api/` | Render |
| Database (MySQL 8) | `database/` | A managed MySQL service |

Deploy in this order: **database, then API, then web app**, then come back and set the API's `CORS_ORIGINS` to the web app's address.

## 1. Database

Render does not host MySQL, so use a managed MySQL 8 provider (for example Aiven or Railway; check their current plans and free tiers).

1. Create a MySQL 8 database named `dfshield` and a user for it.
2. Note the host, port, user and password. You will build `DATABASE_URL` from them:

   ```
   mysql+pymysql://USER:PASSWORD@HOST:PORT/dfshield?charset=utf8mb4
   ```

   If the provider requires TLS, add the SSL parameters its documentation gives for PyMySQL. If the password contains `@`, `:` or `/`, URL-encode it.
3. Create the tables and load the demo data, from a machine with the `mysql` client:

   ```
   mysql -h HOST -P PORT -u USER -p dfshield < database/schema.sql
   mysql -h HOST -P PORT -u USER -p dfshield < database/seed.sql
   ```

   The API also creates any missing tables when it starts, so step 3's first command is optional. The seed adds the demo accounts `user@example.test` and `admin@example.test` (password `demo-pass-1234`).

**Do not use SQLite in production.** Render's disk is wiped on every deploy and restart, so a SQLite database would lose every account and scan.

## 2. API on Render

The repository includes `render.yaml`, a Render Blueprint for the API.

1. Push the repository to GitHub.
2. In Render, choose **New › Blueprint**, connect the repository, and select `render.yaml`. (Or create a **Web Service** by hand with the settings below.)
3. Fill in the environment variables Render asks for (see section 4).
4. Deploy. When it is live, open `https://<your-api>.onrender.com/api/health`. It should answer:

   ```json
   {"status": "ok", "model_version": "effnet-b0-v1"}
   ```

**Manual settings, if you do not use the Blueprint**

| Setting | Value |
|---|---|
| Root directory | `api` |
| Runtime | Python 3 |
| Build command | `pip install -r requirements.txt` |
| Start command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Health check path | `/api/health` |

**Things to know about Render**

- Scans run as background tasks inside the API process, and uploads are stored on the instance's local disk for a few seconds while they are scanned. Run **one instance only**; do not scale out.
- Losing the local disk on restart is harmless: originals are deleted after each scan anyway, and nothing else is stored there.
- On the free plan the service sleeps when idle, so the first request after a pause can take up to a minute. Open `/api/health` before a demo.
- At start-up the API downloads `model.onnx` from `MODEL_URL`. Without it, the API runs a clearly labelled demo scorer.

## 3. Web app on Vercel

1. In Vercel, choose **Add New › Project** and import the repository.
2. Set **Root Directory** to `web`. Vercel detects Vite; keep the defaults (build `npm run build`, output `dist`).
3. Add the environment variables from section 4, then deploy.
4. Open the site and sign in with a demo account.

`web/vercel.json` sends every path to `index.html`, so reloading or sharing a link such as `/admin/users` works instead of giving a 404.

`VITE_` variables are built into the JavaScript at build time. After changing one, **redeploy** for it to take effect. Never put a secret in a `VITE_` variable: anyone can read it in the browser.

## 4. Environment variables

### API (Render)

| Variable | Required | Example | Notes |
|---|---|---|---|
| `DATABASE_URL` | Yes | `mysql+pymysql://dfshield:…@host:3306/dfshield?charset=utf8mb4` | From section 1. Secret. |
| `JWT_SECRET` | Yes | (random) | At least 32 characters. The Blueprint generates one. To make your own: `python -c "import secrets; print(secrets.token_urlsafe(48))"`. Changing it signs everyone out. Secret. |
| `CORS_ORIGINS` | Yes | `https://deepfake-shield.vercel.app` | The exact web app address, no trailing slash. Comma-separate several. Never `*`. |
| `MODEL_URL` | Recommended | `https://github.com/<you>/deepfake-shield/releases/download/v1.0/model.onnx` | Must start with `https://`. |
| `MODEL_SHA256` | Recommended | `3f2a…` | The file's checksum; a different file is refused. |
| `TOKEN_MINUTES` | No | `60` | Sign-in lifetime. |
| `STORAGE_BACKEND` | No | `local` | Only `local` is available. |
| `UPLOAD_RETENTION_MINUTES` | No | `60` | Safety sweep for interrupted scans. |
| `SCANS_PER_HOUR` | No | `20` | Per-user limit. |
| `PYTHON_VERSION` | No | `3.12.8` | Python version Render uses. |

### Web app (Vercel)

| Variable | Required | Value |
|---|---|---|
| `VITE_API_URL` | Yes | `https://<your-api>.onrender.com` (no trailing slash) |
| `VITE_USE_MOCKS` | Yes | `false` |

The mock API only ever starts in development, but set `VITE_USE_MOCKS=false` anyway so the intent is clear.

### Local development

Copy `api/.env.example` to `api/.env` and `web/.env.example` to `web/.env`. Never commit either `.env` file; both are in `.gitignore`.

## 5. Connect the two

1. Copy the Vercel address, for example `https://deepfake-shield.vercel.app`.
2. In Render, set `CORS_ORIGINS` to it and save. Render redeploys.
3. Make sure `VITE_API_URL` on Vercel is the Render address, and redeploy the web app if you changed it.

If the browser console shows a CORS error, the two addresses do not match exactly. Check for `http` vs `https` and a trailing slash.

## 6. After deploying

- [ ] `/api/health` answers `"status": "ok"`.
- [ ] Sign in as the demo user and run a scan end to end.
- [ ] Sign in as the demo admin and open every admin tab.
- [ ] Reload `/admin/users` directly: the page loads.
- [ ] Run the manual cases M1 to M6 in `docs/test-plan.md` and record the results.
- [ ] Change the demo password or disable the demo accounts if the site will be used by real people.

## 7. Updating

Pushing to the main branch redeploys both services automatically. GitHub Actions (`.github/workflows/tests.yml`) runs the web and API tests on every push; check they are green before relying on a deploy.

To roll back, use **Rollback** on the previous deploy in Render, or **Promote to Production** on an earlier deployment in Vercel.
