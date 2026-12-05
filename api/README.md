# DeepFake Shield API

FastAPI + SQLAlchemy 2 + MySQL. It implements `docs/api-contract.md`.

## Run it (quick start with a local file database)

From the `api` folder:

```
python -m venv .venv
.venv\Scripts\activate          # Windows PowerShell (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env          # macOS/Linux: cp .env.example .env
```

Open `.env` and set:

- `DATABASE_URL=sqlite:///./dev.db` (or your MySQL URL)
- `JWT_SECRET=` a random value: `python -c "import secrets; print(secrets.token_urlsafe(48))"`

Then:

```
python -m app.seed                          # demo users, model version and scans
python -m uvicorn app.main:app --reload     # http://localhost:8000/docs
```

Demo accounts (password `demo-pass-1234`): `user@example.test` and `admin@example.test`.

## MySQL

`database/schema.sql` creates the tables and `database/seed.sql` loads the demo data.
The schema is exported from the models: `python -m scripts.export_schema`.

## Tests

```
python -m pytest
```

## Notes

- The score is a **placeholder** until the trained model arrives in Week 5 (`app/detection/model.py`).
- The PDF report route answers 501 until Week 5.
- Uploaded originals are deleted when a scan finishes (success or failure), and a sweep removes any still stored after `UPLOAD_RETENTION_MINUTES`.
