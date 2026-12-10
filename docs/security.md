# DeepFake Shield: Security

Version 1.0. This document describes how the system protects its users and their data, and where each control lives in the code. Every control listed as "Tested" has an automated test that runs in CI (`.github/workflows/tests.yml`).

## 1. Cross-site scripting (XSS)

**Risk.** An attacker gets the browser to run their script, for example through a file name, a user name or an error message that is shown on a page, and uses it to steal the signed-in user's token.

**Controls.**

- All text is rendered through React JSX, which escapes values before they reach the DOM. The code never uses `dangerouslySetInnerHTML`, `innerHTML` or `eval`. A file named `<img src=x onerror=alert(1)>.jpg` is shown as plain text in History and on the result page.
- The API never returns HTML. Every response is JSON, except the PDF report, which is sent as `application/pdf` with `Content-Disposition: attachment` so the browser downloads it rather than rendering it.
- The original file name is reduced to its base name and cut to 255 characters before it is stored (`api/app/routers/scans.py`). It is only ever displayed, never used as a path. Tested: `test_stored_name_is_generated_and_original_name_is_safe`.
- Validation errors (HTTP 422) leave out the submitted value, so input is never echoed back (`api/app/main.py`). Tested: `test_register_short_password_is_422_and_does_not_echo_it`.

**Recommended next step.** Add a Content-Security-Policy header in `web/vercel.json` (for example `default-src 'self'; connect-src 'self' https://<api-host>`) once the final API address is known.

## 2. Tokens and sessions

**Risk.** A stolen, forged or long-lived token lets someone act as a user or an admin.

**Controls.**

- Sign-in returns a JWT signed with HS256 and `JWT_SECRET`. The algorithm is fixed on decode, so tokens with `alg: none` or another secret are refused (`api/app/security.py`). Tested: `test_token_signed_with_another_secret_is_401`, `test_unsigned_alg_none_token_is_401`.
- Tokens expire after `TOKEN_MINUTES` (60 by default). Tested: `test_expired_token_is_401`.
- The API refuses to start with a `JWT_SECRET` shorter than 32 characters or with the placeholder from `.env.example`. Tested: `test_weak_or_placeholder_jwt_secret_is_refused`.
- Every request looks the user up again, so a disabled account's token stops working at once, without waiting for it to expire. Tested: `test_disabled_account_token_stops_working`.
- The web app keeps the token in `sessionStorage`, never `localStorage`, so it is cleared when the tab closes (`web/src/components/AuthProvider.jsx`). Tested: `Login page > signs in the demo user` checks `localStorage` stays empty.
- Sign out removes the token and clears the TanStack Query cache, so the next person on the same browser never sees the previous user's scans. Any 401 from the API signs the user out automatically.
- Passwords are hashed with Argon2 and never stored or logged in plain text. Tested: `test_passwords_are_stored_as_argon2_hashes`. No response ever contains a password or hash. Tested: `test_api_responses_never_include_password_hashes_or_storage_keys`.
- A failed sign-in always gives the same message, whether the email exists or not, and an unknown email is checked against a dummy hash so both take the same time. Tested: `test_login_failures_use_one_message`.
- After 5 failed attempts for one email, sign-in is refused for 15 minutes (HTTP 429). Tested: `test_login_is_limited_after_five_failures`.

**Roles.** Admin routes check the role on the server with the `require_admin` dependency. Hiding admin pages in the web app is a convenience, not the protection. Tested: `test_admin_routes_answer_401_without_token_and_403_for_users`. An admin cannot disable or demote their own account, so the system cannot be left with no admin by mistake. Tested: `test_admin_cannot_disable_or_demote_self_and_unknown_user_is_404`.

## 3. Uploads

**Risk.** A malicious upload fills the disk, crashes the decoder, overwrites a server file or is served back to other users.

**Controls** (`api/app/routers/scans.py`, `api/app/storage.py`):

| Control | Detail | Tested by |
|---|---|---|
| Type allow-list | JPEG, PNG, WebP images; MP4, WebM, MOV videos. Anything else is 415. | `test_rejects_wrong_type_too_large_and_unreadable_files` |
| Size limit while reading | The upload is read in 1 MB chunks and refused with 413 as soon as it passes 10 MB (image) or 50 MB (video), so a huge file is never held in memory. | same |
| Real content check | The bytes must decode as an image, or open as a video. The declared type alone is not trusted. Unreadable files are 422. | same |
| Video length | Videos longer than 30 seconds are refused and deleted at once. | `test_video_over_30_seconds_is_422` |
| Generated names | Files are stored as `uuid4().hex` plus an extension from the allow-list, never under the user's file name. | `test_stored_name_is_generated_and_original_name_is_safe` |
| No path traversal | The storage layer refuses any key that would leave its folder. | `test_storage_refuses_keys_that_escape_its_folder` |
| Private storage | Originals are never served by any route. Only results (label, score, frames) are returned. | `test_api_responses_never_include_password_hashes_or_storage_keys` |
| Ownership | A scan that is not yours is answered with 404, not 403, so nobody can probe which ids exist. Scan ids are random UUIDs. | `test_someone_elses_scan_is_404` |
| Rate limit | 20 scans per user per hour (`SCANS_PER_HOUR`), then 429. | `test_scans_per_hour_limit_is_429` |

The browser also checks type and size before uploading (`web/src/lib/uploadRules.js`). That check only gives faster feedback; the API repeats every check.

## 4. CORS

**Risk.** Another website calls the API from a signed-in user's browser.

**Controls** (`api/app/main.py`):

- `allow_origins` comes from `CORS_ORIGINS` and lists only the web app's own address. It is never `*`.
- `allow_credentials` is `False`: the token travels in the `Authorization` header, not in cookies, so a browser never attaches it automatically to a cross-site request.
- Only the methods (`GET`, `POST`, `PATCH`, `DELETE`) and headers (`Authorization`, `Content-Type`) the app needs are allowed.

Tested: `test_cors_allows_only_the_web_origin`, `test_cors_preflight_from_an_unknown_site_is_not_allowed`.

In production, `CORS_ORIGINS` must be the exact Vercel address, for example `https://deepfake-shield.vercel.app`, with no trailing slash. See `docs/deployment.md`.

## 5. Privacy

**What is collected.** Name, email, Argon2 password hash, role, sign-in time, and for each scan: the original file name, type, size, result and timestamps. Audit logs record admin actions and system events with the acting account's email.

**What is not kept.**

- Uploaded originals are deleted as soon as the scan finishes, whether it succeeded or failed. Tested: `test_image_scan_completes_and_original_is_deleted`, `test_failed_scan_is_marked_failed_and_original_is_still_deleted`.
- A background sweep deletes any original still stored after `UPLOAD_RETENTION_MINUTES` (60 by default), in case a scan was interrupted. Tested: `test_sweep_deletes_originals_older_than_retention`.
- Frame images are not stored; only per-frame scores are.

**Who can see what.**

- A user sees only their own scans and reports. Tested: `test_list_shows_only_own_scans_newest_first_with_paging_and_filter`, `test_report_of_someone_elses_scan_is_404_and_needs_a_token`.
- An admin sees accounts, counts, statistics, logs and model versions, but never another user's files or results.
- A user can delete any of their scans at any time. Tested: `test_delete_scan`.

**Honest results.** Every result screen and PDF report states that the result is an estimate, not proof. Tested: `test_report_text_has_the_result_and_the_estimate_sentence`.

## 6. Secrets and configuration

- All secrets come from environment variables (`api/app/config.py`). `.env` and every `.env.*` file except `.env.example` are in `.gitignore`.
- The model file is downloaded only over `https://`, and if `MODEL_SHA256` is set, a file with a different checksum is refused. Tested: `test_plain_http_url_is_refused`, `test_wrong_checksum_is_refused`.
- The web app's mock API (MSW) only runs in development with `VITE_USE_MOCKS=true`; it is never part of a production build.

## 7. Reporting a problem

If you find a security issue, do not open a public GitHub issue. Email the repository owner with the steps to reproduce it.
