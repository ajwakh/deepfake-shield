# DeepFake Shield: Test Plan

Version 1.0

## 1. Scope

This plan covers the web app (`web/`) and the API (`api/`) for the three kinds of people who use the system: a **visitor** (not signed in), a **user** and an **admin**. It records 32 test cases: 26 automated, 6 manual.

## 2. How to run the tests

Web app (Vitest, from `web/`):

```
npm ci
npm run test:run
```

API (pytest, from `api/`):

```
pip install -r requirements.txt
python -m pytest
```

Both suites also run on every push in GitHub Actions (`.github/workflows/tests.yml`).

## 3. Test environment

| Item | Automated runs | Manual runs |
|---|---|---|
| Web | Vitest 5, jsdom, mock API (MSW) from `web/src/mocks/handlers.js` | Deployed site on Vercel, latest Chrome |
| API | pytest 8, FastAPI TestClient, throwaway SQLite database | Deployed API on Render, MySQL |
| Accounts | Created by the tests | Demo accounts: `user@example.test` and `admin@example.test`, password `demo-pass-1234` |

## 4. Summary of the last run

| Suite | Result | Date |
|---|---|---|
| Web (Vitest) | 63 passed, 0 failed (16 files) | 2026-12-11 |
| Web lint (ESLint) | 0 errors | 2026-12-11 |
| API (pytest) | 49 passed, 0 failed, 0 skipped | 2026-12-11 |
| Manual cases | See section 5, cases M1 to M6 | Fill in after the run |

## 5. Test cases

Legend for **Type**: A = automated, M = manual. **Result** is Pass, Fail or Not run.

### 5.1 Visitor

| ID | Role | Type | Test case | Steps | Expected result | Automated test | Result |
|---|---|---|---|---|---|---|---|
| TC-01 | Visitor | A | Register with valid details | Fill name, email, a 10+ character password twice, submit | Account created, sent to Sign in with a confirmation | `Register.test.jsx` › creates an account; `test_register_login_me` | Pass |
| TC-02 | Visitor | A | Register validation | Submit a short password and a different confirmation | "Password must be at least 10 characters." and "Passwords do not match." shown; nothing sent | `Register.test.jsx` › checks the password length | Pass |
| TC-03 | Visitor | A | Register with an email already in use | Register `user@example.test` again | 409, "An account with that email already exists." | `Register.test.jsx` › refuses an email; `test_register_duplicate_is_409` | Pass |
| TC-04 | Visitor | A | Protected page while signed out | Open `/history` | Redirected to Sign in | `App.test.jsx` › sends a visitor to sign in | Pass |
| TC-05 | Visitor | A | Unknown address | Open `/no-such-page` | "Page Not Found" page | `App.test.jsx` › shows the not found page | Pass |

### 5.2 User

| ID | Role | Type | Test case | Steps | Expected result | Automated test | Result |
|---|---|---|---|---|---|---|---|
| TC-06 | User | A | Sign in with correct details | Sign in as the demo user | Sent to `/scan`; token in `sessionStorage`, nothing in `localStorage` | `Login.test.jsx` › signs in the demo user | Pass |
| TC-07 | User | A | Sign in with a wrong password | Wrong password | "That email and password do not match." | `Login.test.jsx` › shows the API's message; `test_login_failures_use_one_message` | Pass |
| TC-08 | User | A | Sign-in lockout | 5 wrong passwords, then a 6th try | 429, "Too many failed attempts. Try again in 15 minutes." | `test_login_is_limited_after_five_failures` | Pass |
| TC-09 | User | A | Expired or forged token | Call the API with an expired, re-signed or `alg: none` token | 401 | `test_expired_token_is_401`, `test_token_signed_with_another_secret_is_401`, `test_unsigned_alg_none_token_is_401` | Pass |
| TC-10 | User | A | Scan an image | Upload a JPEG | 202, scan completes, original deleted from storage | `test_image_scan_completes_and_original_is_deleted` | Pass |
| TC-11 | User | A | Scan with a face gets a label | Upload an image with a face | Score between 0 and 1 and a label of real, uncertain or likely_fake | `test_scan_with_a_face_gets_a_score_and_label` | Pass |
| TC-12 | User | A | Scan a video | Upload a short MP4 | 16 frames analysed | `test_video_scan_samples_16_frames` | Pass |
| TC-13 | User | A | Refused uploads | Upload a PDF, an 11 MB image, a corrupt JPEG, a 31-second video | 415, 413, 422, 422 with clear messages | `test_rejects_wrong_type_too_large_and_unreadable_files`, `test_video_over_30_seconds_is_422` | Pass |
| TC-14 | User | A | Hourly scan limit | Start more scans than `SCANS_PER_HOUR` | 429 | `test_scans_per_hour_limit_is_429` | Pass |
| TC-15 | User | A | Result announced to screen readers | Finish a scan on the Scan page | Live region (`aria-live="polite"`) reads "Result: Likely Fake", score and explanation; failures read "Scan failed: …" | `Scan.test.jsx` (4 tests) | Pass |
| TC-16 | User | A | Result page announces status | Open a completed scan | Hidden live region reads "Result ready: <label>, score <n>%." | `ScanResult.test.jsx` › shows a scan; `format.test.js` | Pass |
| TC-17 | User | A | Someone else's scan | Open or download another user's scan id | 404 "Scan not found." | `test_someone_elses_scan_is_404`, `test_report_of_someone_elses_scan_is_404_and_needs_a_token`, `ScanResult.test.jsx` › says when a scan does not exist | Pass |
| TC-18 | User | A | History list and filter | Open History, filter by label, page through | Only own scans, newest first, filter and paging work | `test_list_shows_only_own_scans_newest_first_with_paging_and_filter` | Pass |
| TC-19 | User | A | Delete a scan | Delete a scan from History | 204; it no longer appears | `test_delete_scan` | Pass |
| TC-20 | User | A | PDF report | Download the report of a completed scan | PDF attachment with label, score and "an estimate, not proof"; video reports have a frame table; unfinished scans give 409 | `test_reports.py` (5 tests) | Pass |
| TC-21 | User | A | Every form field has a label | Render Login, Register, Scan, History, Video, Audio, Navbar, Upload area | No input, select or textarea without a label | `a11y.test.jsx` (12 tests) | Pass |
| TC-22 | User | A | Page error does not blank the app | A page throws while rendering | "Something went wrong" alert; navigation still works; "Try again" and navigating away recover | `ErrorBoundary.test.jsx` (5 tests), `Layout.test.jsx` › keeps the navigation on screen | Pass |
| TC-23 | User | A | User cannot open the admin area | Sign in as a user, open `/admin`; call admin API routes | Sent to `/scan`; API answers 403 | `App.test.jsx` › sends a normal user who opens /admin; `test_admin_routes_answer_401_without_token_and_403_for_users` | Pass |

### 5.3 Admin

| ID | Role | Type | Test case | Steps | Expected result | Automated test | Result |
|---|---|---|---|---|---|---|---|
| TC-24 | Admin | A | Admin dashboard loads lazily | Sign in as admin, use the Admin link in the sidebar | Admin link shown only to admins; "Loading page…" then the dashboard with "Scans per day"; admin code is in separate chunks | `Sidebar.test.jsx` › shows the Admin link only to an admin; `App.test.jsx` › loads admin pages lazily; › shows a loading message | Pass |
| TC-25 | Admin | A | Statistics, users, logs, models | Open each admin tab | Totals, users with scan counts, logs and model versions load | `App.test.jsx` › loads the admin users tab; `test_admin_stats_users_logs_and_models` | Pass |
| TC-26 | Admin | A | Disable an account | Disable a user | That user's existing token stops working at once | `test_disabled_account_token_stops_working` | Pass |
| TC-27 | Admin | A | Cannot lock yourself out | Disable or demote your own account | 409 "You cannot disable or demote your own account." | `test_admin_cannot_disable_or_demote_self_and_unknown_user_is_404` | Pass |
| TC-28 | Admin | A | Activate a model version | Activate another version | Exactly one version is active | `test_activate_model_version_keeps_exactly_one_active` | Pass |

Security cases for both roles (CORS, Argon2 hashes, no secrets in responses, storage paths, weak secrets) are covered by `api/tests/test_security.py` and listed in `docs/security.md`.

### 5.4 Manual cases (run on the deployed site)

Run these after deploying. Fill in the **Result**, **Date** and **Notes** columns with what you actually saw.

| ID | Role | Test case | Steps | Expected result | Result | Date | Notes |
|---|---|---|---|---|---|---|---|
| M1 | User | Full flow on the live site | Sign in as `user@example.test`, scan a photo, open the result, download the PDF, delete the scan | Every step works with no console errors | Not run | | |
| M2 | User | Screen reader announcement | With NVDA (Windows) or VoiceOver (macOS) on, start a scan on the Scan page | The result is read out without moving focus | Not run | | |
| M3 | User | Keyboard only | Complete M1 using only Tab, Shift+Tab, Enter and Space | Every control is reachable and has a visible focus outline | Not run | | |
| M4 | User | Sign out on a shared browser | Sign out, press Back, reload | Signed-out view; no scans from the previous user visible | Not run | | |
| M5 | Admin | Admin flow on the live site | Sign in as `admin@example.test`, open each tab, disable then re-enable the demo user | All tabs load; the disabled user cannot sign in until re-enabled | Not run | | |
| M6 | Admin | Direct link refresh | Open `https://<your-site>/admin/users` in a new tab and reload | The page loads (no 404 from Vercel) | Not run | | |

## 6. Defects found during this round

| ID | Found in | Description | Status |
|---|---|---|---|
| D-01 | Web tests | 5 Navbar and Layout tests failed after Navbar started using `useAuth`, because they rendered without `AuthProvider` | Fixed: tests now render inside the real providers (`web/src/test/utils.jsx`) |
| D-02 | Video page | The preview called `URL.createObjectURL` on every render and never released the URLs | Fixed: uses `usePreviewUrl` |
| D-03 | Video page | Browser limit was 100 MB; the requirement and the API allow 50 MB | Fixed: browser limit is now 50 MB |
| D-04 | Navbar, Video and Audio pages | Search field and file pickers had no label | Fixed: labels added, covered by `a11y.test.jsx` |
| D-05 | API tests | 3 tests were skipped because `onnx` and `pypdf` were not installed | Fixed: added to `api/requirements.txt` |
| D-06 | Sidebar | Admins had no link to the admin area and had to type `/admin` | Fixed: an Admin link shows for admins only |
