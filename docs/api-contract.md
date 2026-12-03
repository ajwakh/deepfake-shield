# DeepFake Shield API contract and data model

Version 1.0. The contract both halves of the project agree on. The web app is built against it with mocks first, the API implements it, and neither side changes a shape without changing this document in the same commit. Copy it into `docs/api-contract.md` and extend it.

## 1. Conventions

- Every route starts with `/api`. Request and response bodies are JSON, except the upload (multipart) and the report (PDF).
- Signed-in requests send `Authorization: Bearer <token>`.
- Times are ISO 8601 in UTC, for example `2026-11-10T09:12:00Z`.
- Scans are addressed by `id`, a random UUID. The database's numeric id never leaves the API.
- Errors use FastAPI's shape. Most errors carry one sentence the web app can show as it is:

```json
{ "detail": "That email and password do not match." }
```

Validation errors (422) carry a list, one entry per field:

```json
{ "detail": [ { "loc": ["body", "password"], "msg": "String should have at least 10 characters", "type": "string_too_short" } ] }
```

| Status | Meaning in this API |
|---|---|
| 200, 201, 202, 204 | OK, created, accepted for processing, deleted |
| 401 | No token, or the token is invalid or expired. The web app signs the user out |
| 403 | Signed in, but this route is for admins |
| 404 | Not found, including a scan that belongs to someone else |
| 409 | Conflicts with the current state, such as a report for a scan that has not completed |
| 413, 415 | File too large, or not an accepted type |
| 422 | The request is invalid, including a file that cannot be read as an image or video |
| 429 | Too many requests: sign-in attempts or scans per hour |

## 2. Shapes

**User**

```json
{ "id": 7, "name": "Sara Ahmed", "email": "user@example.test", "role": "user", "is_active": true, "created_at": "2026-11-10T09:12:00Z" }
```

**Scan**

```json
{
  "id": "5f0c2a8e-3b1d-4f4e-9a57-2c6d8e1b7a10",
  "status": "completed",
  "media_type": "video",
  "original_name": "interview.mp4",
  "label": "likely_fake",
  "score": 0.82,
  "explanation": "A face was found in 15 of 16 frames. 12 of them scored above 0.65, the highest at 0.91.",
  "frames_analysed": 16,
  "faces_found": 15,
  "model_version": "effnet-b0-v1",
  "created_at": "2026-11-10T09:12:00Z",
  "completed_at": "2026-11-10T09:12:41Z",
  "error": null,
  "frames": [ { "index": 0, "time_ms": 0, "face_found": true, "score": 0.79 } ]
}
```

`status` is `queued`, `processing`, `completed` or `failed`. `label`, `score` and `explanation` are `null` until the scan completes. `error` is a sentence when the scan fails. `frames` appears only on `GET /api/scans/{id}`; the list returns the same object without it.

**Page of results**

```json
{ "items": [], "total": 42, "page": 1, "page_size": 10 }
```

## 3. Endpoints

### Health

| Method and path | Auth | Response |
|---|---|---|
| `GET /api/health` | none | 200 `{ "status": "ok", "model_version": "effnet-b0-v1" }` |

### Accounts

| Method and path | Auth | Request | Response |
|---|---|---|---|
| `POST /api/auth/register` | none | `{ "name", "email", "password" }`, password at least 10 characters | 201 User. 409 if the email has an account. 422 |
| `POST /api/auth/login` | none | `{ "email", "password" }` | 200 `{ "access_token", "token_type": "bearer", "expires_in": 3600, "user": User }`. 401 with one message for every failure. 429 after five failures in 15 minutes |
| `GET /api/auth/me` | user | | 200 User. 401 |

### Scans

| Method and path | Auth | Request | Response |
|---|---|---|---|
| `POST /api/scans` | user | multipart form, field `file` | 202 Scan with `status: "queued"`. 413, 415, 422, 429 |
| `GET /api/scans` | user | `?page=1&page_size=10&label=likely_fake` | 200 Page of Scan, newest first, own scans only |
| `GET /api/scans/{id}` | user | | 200 Scan with `frames`. 404 if missing or not yours |
| `DELETE /api/scans/{id}` | user | | 204. 404 |
| `GET /api/scans/{id}/report` | user | | 200 `application/pdf` with `Content-Disposition: attachment`. 409 unless completed. 404 |

### Admin

Every admin route answers 401 without a token and 403 for a user who is not an admin.

| Method and path | Request | Response |
|---|---|---|
| `GET /api/admin/stats` | `?days=30` | 200 `{ "totals": { "users", "scans", "completed", "failed" }, "by_day": [ { "day": "2026-11-10", "scans": 14 } ], "by_label": { "real", "uncertain", "likely_fake" } }` |
| `GET /api/admin/users` | `?query=sara&page=1` | 200 Page of User, each with `scan_count` and `last_login_at` |
| `PATCH /api/admin/users/{id}` | `{ "is_active": false }` or `{ "role": "admin" }` | 200 User. 409 if an admin tries to disable or demote themselves |
| `GET /api/admin/logs` | `?page=1` | 200 Page of `{ "id", "actor", "action", "target", "created_at" }` |
| `GET /api/admin/model-versions` | | 200 list of model versions with thresholds and metrics |
| `POST /api/admin/model-versions/{id}/activate` | | 200 the activated version. Exactly one version is active |

## 4. Data model

Six MySQL tables. Define them as SQLAlchemy models in `api/app/models.py` with `__table_args__ = {"mysql_engine": "InnoDB", "mysql_charset": "utf8mb4"}`, and export `database/schema.sql` from the models so the two never drift. Names are plural and `snake_case`, and every foreign key ends in `_id`.

**users**

| Column | Type | Notes |
|---|---|---|
| id | INT UNSIGNED, primary key | |
| name | VARCHAR(120) NOT NULL | |
| email | VARCHAR(190) NOT NULL | Unique, stored in lower case |
| password_hash | VARCHAR(255) NOT NULL | Argon2id |
| role | ENUM('user','admin') NOT NULL DEFAULT 'user' | |
| is_active | BOOLEAN NOT NULL DEFAULT TRUE | Disable instead of deleting an account with history |
| created_at | DATETIME NOT NULL | |
| last_login_at | DATETIME NULL | |

**model_versions**

| Column | Type | Notes |
|---|---|---|
| id | INT UNSIGNED, primary key | |
| version | VARCHAR(40) NOT NULL | Unique, for example effnet-b0-v1 |
| architecture | VARCHAR(60) NOT NULL | |
| threshold_real | DECIMAL(4,3) NOT NULL DEFAULT 0.350 | |
| threshold_fake | DECIMAL(4,3) NOT NULL DEFAULT 0.650 | |
| metric_accuracy, metric_precision, metric_recall, metric_f1, metric_auc | DECIMAL(5,4) NULL | From `model/metrics.json`. `precision` alone is a reserved word in MySQL |
| is_active | BOOLEAN NOT NULL DEFAULT FALSE | Exactly one active version |
| released_at | DATETIME NOT NULL | |
| notes | TEXT NULL | |

**scans**

| Column | Type | Notes |
|---|---|---|
| id | INT UNSIGNED, primary key | Never sent to the browser |
| public_id | CHAR(36) NOT NULL | Unique UUID, the `id` in the API |
| user_id | INT UNSIGNED NOT NULL | FK to users, ON DELETE CASCADE |
| model_version_id | INT UNSIGNED NULL | FK to model_versions |
| media_type | ENUM('image','video') NOT NULL | |
| original_name | VARCHAR(255) NOT NULL | Shown to the user, never used as a path |
| mime_type | VARCHAR(80) NOT NULL | |
| size_bytes | INT UNSIGNED NOT NULL | |
| storage_key | VARCHAR(120) NULL | Generated name in the bucket. NULL once deleted |
| status | ENUM('queued','processing','completed','failed') NOT NULL DEFAULT 'queued' | |
| label | ENUM('real','uncertain','likely_fake') NULL | |
| score | DECIMAL(5,4) NULL | |
| explanation | TEXT NULL | |
| error_message | VARCHAR(255) NULL | |
| frames_analysed | SMALLINT UNSIGNED NOT NULL DEFAULT 0 | |
| faces_found | SMALLINT UNSIGNED NOT NULL DEFAULT 0 | |
| created_at | DATETIME NOT NULL | |
| completed_at | DATETIME NULL | |
| file_deleted_at | DATETIME NULL | When the original was removed from storage |

Index on `(user_id, created_at)`.

**scan_frames**

| Column | Type | Notes |
|---|---|---|
| id | INT UNSIGNED, primary key | |
| scan_id | INT UNSIGNED NOT NULL | FK to scans, ON DELETE CASCADE |
| frame_index | SMALLINT UNSIGNED NOT NULL | Unique with scan_id |
| time_ms | INT UNSIGNED NOT NULL | |
| face_found | BOOLEAN NOT NULL | |
| score | DECIMAL(5,4) NULL | NULL when no face was found |

**reports**

| Column | Type | Notes |
|---|---|---|
| id | INT UNSIGNED, primary key | |
| scan_id | INT UNSIGNED NOT NULL | FK to scans, ON DELETE CASCADE |
| user_id | INT UNSIGNED NOT NULL | FK to users, ON DELETE CASCADE |
| created_at | DATETIME NOT NULL | One row per download. The PDF itself is generated on request and not stored |

**audit_logs**

| Column | Type | Notes |
|---|---|---|
| id | BIGINT UNSIGNED, primary key | |
| actor_id | INT UNSIGNED NULL | FK to users, ON DELETE SET NULL |
| action | VARCHAR(80) NOT NULL | For example `user.disabled`, `model.activated`, `scan.failed` |
| target_type | VARCHAR(40) NULL | |
| target_id | VARCHAR(40) NULL | |
| details | JSON NULL | Never file contents, faces or passwords |
| created_at | DATETIME NOT NULL | Indexed |

## 5. Seed data

`database/seed.sql` should let anyone sign in as each role on a fresh database:

- `user@example.test` and `admin@example.test`, with invented names and Argon2 hashes of the demo password listed in the README
- One active model version with its thresholds and metrics
- Five or six completed scans for the demo user across all three labels, with frame scores, so the history, result and admin pages have something to show. Seeded scans have no stored file

Never put a real person's data or a real password in the seed file.
