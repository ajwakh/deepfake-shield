# DeepFake Shield: Admin Manual

This guide is for administrators. Admins can do everything a normal user can (see the [User Manual](user-manual.md)), plus manage accounts, watch usage and choose which detection model is active.

> **What admins cannot see.** Admins never see other people's uploaded files, results or reports. The admin area shows accounts, counts and statistics only. This is by design and is enforced by the API, not just hidden in the web app.

## 1. Open the admin area

1. Sign in with an admin account. (Demo: `admin@example.test`, password `demo-pass-1234`. Change or disable this account on a real deployment.)
2. Choose **Admin** in the sidebar. This link only appears for admins.

The admin area has four tabs: **Statistics**, **Users**, **Logs** and **Models**. Each tab loads the first time you open it, so you may briefly see "Loading page…".

If a normal user opens an admin address directly, they are sent to the Scan page, and the API refuses their requests with 403.

## 2. Statistics

The Statistics tab shows:

- **Totals**: the number of users and scans, and how many scans completed or failed.
- **Scans per day**: use the **Time range** menu to show the last 7, 30 or 90 days.
- **Results by label**: how many completed scans were Real, Uncertain or Likely Fake.

A sudden rise in failed scans usually points to a problem with the model file or the server. Check the **Logs** tab for `scan.failed` entries.

## 3. Users

The Users tab lists every account with its name, email, role, status, scan count and last sign-in.

**Find a user.** Type part of a name or email into the search box and choose **Search**.

**Disable or enable an account.** Choose **Disable** next to the user. The effect is immediate: they are signed out on their next action and cannot sign in again until you choose **Enable**. Their scans are kept. Disable an account rather than asking for it to be deleted when you need to stop someone using the system.

**Change a role.** Choose **Make admin** to give a user admin rights, or **Make user** to remove them. Give admin rights only to people who need them.

**Protection against lock-out.** You cannot disable or demote your own account. This makes sure the system always keeps at least one working admin. To step down, ask another admin to change your role.

## 4. Logs

The Logs tab lists recorded events, newest first, with who did it, what they did, what it affected and when.

| Action | Meaning |
|---|---|
| `user.disabled` | An admin disabled an account. |
| `user.enabled` | An admin enabled an account. |
| `user.role_changed` | An admin changed an account's role. |
| `model.activated` | An admin made a model version active. |
| `scan.failed` | A scan failed (logged by the system). |

Logs never contain file contents, faces or passwords.

## 5. Models

The Models tab lists every registered version of the detection model with its accuracy, precision, recall, F1, AUC and its two thresholds. Exactly one version is **Active**, and every new scan uses it.

**How the thresholds work.** A score below the Real threshold is labelled Real, a score at or above the Fake threshold is labelled Likely Fake, and anything in between is Uncertain.

**Activate a different version.** Choose **Activate** next to it. New scans use it straight away; existing results keep the model version that produced them, which is shown on each result page.

Before activating a version, compare its numbers with the current one. Prefer the version with the better recall and AUC on the same test set.

**Add a new version.** A developer trains the model in Colab (`model/train.ipynb`), publishes `model.onnx` as a GitHub release asset, sets `MODEL_URL` (and `MODEL_SHA256`) on the API, then registers it from the `api` folder:

```
python -m scripts.register_model --threshold-real 0.35 --threshold-fake 0.65
```

Use the thresholds printed by the notebook and recorded in `model/model-card.md`.

## 6. Routine checks

| How often | Check |
|---|---|
| Daily | Statistics: is the failed count rising? |
| Weekly | Users: are there admin accounts that should not be admins? |
| Weekly | Logs: are there role changes or disables you did not expect? |
| After each deploy | Open `/api/health` on the API. It should answer `"status": "ok"` with the active model version. |

## 7. Settings that only the server can change

These are environment variables on the API server (see [deployment.md](deployment.md)). Changing them needs a redeploy.

| Variable | Default | Effect |
|---|---|---|
| `SCANS_PER_HOUR` | 20 | Scans each user may start per hour. |
| `TOKEN_MINUTES` | 60 | How long a sign-in lasts. |
| `UPLOAD_RETENTION_MINUTES` | 60 | The longest an uploaded original may stay on the server if a scan is interrupted. |
| `CORS_ORIGINS` | `http://localhost:5173` | The web app address allowed to call the API. |

## 8. Troubleshooting

| Problem | What to do |
|---|---|
| A user says they cannot sign in | Check in Users that their account is Active. If they typed a wrong password 5 times, they must wait 15 minutes. |
| Every scan fails | Check `/api/health`, then the Logs tab. The model file may not have downloaded: check `MODEL_URL` and `MODEL_SHA256` on the server. |
| The admin area shows "Something went wrong" | Choose **Try again** or another tab. If it keeps happening, check the API is running. |
| You were demoted by mistake | Another admin must restore your role. If no admin is left, a developer can set `role = 'admin'` for your account directly in the database. |
