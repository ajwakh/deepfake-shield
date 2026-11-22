\# DeepFake Shield: Requirements



Version 1.0



\## 1. Purpose



DeepFake Shield is a web application where a person uploads an image or a short video and gets a clear answer to one question: does this face look manipulated? The result is one of three labels (Real, Uncertain or Likely Fake) with a score and a short explanation in plain language. A result is an estimate, not proof.



\## 2. Roles



Role names in code and in the database are exactly `user` and `admin`.



| Role | May see | May do |

|------|---------|--------|

| Visitor (not signed in) | Home page, sign in, register | Create an account |

| User | Own scans, own results, own reports | Upload files, view results, download reports, delete own scans |

| Admin | Every user, scan statistics, logs, model versions | Disable or enable accounts, change roles, activate a model version. An admin does not see other users' files |



\## 3. Modules



1\. Accounts: register, sign in, sign out

2\. Upload: drag and drop, checks in the browser, previews

3\. Scan API: upload, storage, background scans, statuses

4\. Detection model: training, evaluation, export

5\. Result page: label, score, explanation, frame chart

6\. Scan history: list, filter, delete

7\. PDF reports

8\. Admin: users and statistics

9\. Admin: logs and model versions

10\. Privacy: retention, deletion, rate limits



\## 4. Functional requirements



\### Module 1: Accounts



\- FR-1.1: A visitor can create a user account with an email address and a password of at least 8 characters.

\- FR-1.2: Passwords are stored only as argon2 hashes. A password is never stored or logged in plain text.

\- FR-1.3: A registered user can sign in. The API returns a token that expires after 60 minutes.

\- FR-1.4: A signed-in user can sign out. The web app then discards the token held in sessionStorage.

\- FR-1.5: A disabled account cannot sign in.



\### Module 2: Upload



\- FR-2.1: The upload area accepts images of type image/jpeg, image/png or image/webp, up to 10 MB.

\- FR-2.2: The upload area accepts videos of type video/mp4, video/webm or video/quicktime, up to 50 MB and 30 seconds long.

\- FR-2.3: The browser checks file type, size and video length before uploading and shows a clear error message for a file that fails.

\- FR-2.4: The user can choose a file by drag and drop or with a file picker, and sees a preview before uploading.

\- FR-2.5: The API checks size and real file content again, because a browser check is a convenience and not a control.



\### Module 3: Scan API



\- FR-3.1: An accepted upload is answered with HTTP 202 and the scan id, which is a random UUID.

\- FR-3.2: Every scan has one of four statuses: queued, processing, completed or failed.

\- FR-3.3: The web app polls GET /api/scans/{id} every 2 seconds until the status is completed or failed.

\- FR-3.4: A scan that does not belong to the signed-in user is answered with 404.

\- FR-3.5: Uploaded files are kept in private storage under random names generated with uuid4.



\### Module 4: Detection model



\- FR-4.1: For a video, the system samples 16 frames evenly across its length. For an image, it uses the image as one frame.

\- FR-4.2: In each frame the system finds the largest face with OpenCV, crops it with a 20 percent margin and resizes it to 224 by 224 pixels.

\- FR-4.3: The scan's score is the mean of the highest half of the frame scores, on a scale from 0 to 1.

\- FR-4.4: The same face detector and crop are used in training and in the API.

\- FR-4.5: The model is trained in Google Colab and exported to ONNX. Its accuracy, precision, recall, F1 and AUC are recorded in model/metrics.json and in the model card.

\- FR-4.6: Model weight files are never committed. The API downloads the model from MODEL\_URL at start-up.



\### Module 5: Result page



\- FR-5.1: The result page shows the label (Real, Uncertain or Likely Fake), the score and an explanation.

\- FR-5.2: Each model version stores two thresholds. By default, a score below 0.35 is Real, from 0.35 up to 0.65 is Uncertain, and 0.65 or above is Likely Fake.

\- FR-5.3: If no face is found in any frame, the scan completes as Uncertain with an explanation that no clear face could be found.

\- FR-5.4: The explanation is built from evidence: how many frames were analysed, in how many a face was found, how many scored above the fake threshold, and the highest frame score.

\- FR-5.5: Every result page and every report carries the sentence "This result is an estimate, not proof."



\### Module 6: Scan history



\- FR-6.1: A signed-in user can see a list of their own scans, newest first.

\- FR-6.2: The user can filter the list by label.

\- FR-6.3: The user can delete one of their own scans.



\### Module 7: PDF reports



\- FR-7.1: A user can download a PDF report for any of their own completed scans.

\- FR-7.2: The report shows the label, score, explanation, scan date and model version, and it carries the sentence "This result is an estimate, not proof."



\### Module 8: Admin: users and statistics



\- FR-8.1: An admin can see a list of all users.

\- FR-8.2: An admin can disable or enable accounts and change a user's role.

\- FR-8.3: An admin can see scan statistics: total scans, scans per label and failed scans.

\- FR-8.4: An admin cannot see other users' uploaded files.

\- FR-8.5: A signed-in user who is not an admin is answered with 403 by every admin route.



\### Module 9: Admin: logs and model versions



\- FR-9.1: The system keeps audit logs of sign-ins, admin actions and scan outcomes, and an admin can read them.

\- FR-9.2: Logs never contain file contents, faces or passwords.

\- FR-9.3: An admin can see all model versions and activate one of them.

\- FR-9.4: Every scan records which model version produced its result.



\### Module 10: Privacy



\- FR-10.1: The original uploaded file is deleted as soon as analysis finishes, whether it succeeds or fails, and the deletion time is recorded in file\_deleted\_at.

\- FR-10.2: A cleanup sweep deletes any original file that is still stored after 60 minutes.

\- FR-10.3: A user can start at most 20 scans per hour. The 21st request is answered with 429.

\- FR-10.4: Results are kept until the user deletes the scan or the account.

\- FR-10.5: Scans are addressed by a random UUID and never by the database id.



\## 5. Non-functional requirements



\- NFR-1: Role rules are enforced by the API. A hidden button in the web app is never the protection.

\- NFR-2: The web app works on a phone screen as well as on a computer.

\- NFR-3: No secret (JWT secret, service key, password) is stored in Git. Variables starting with VITE\_ are public and never hold secrets.

\- NFR-4: The API allows cross-origin requests only from the origins listed in its settings, never from all origins.

\- NFR-5: The repository stays under 20 MB and contains no model weight files.



\## 6. Out of scope



\- Real-time detection of live calls or streams

\- Native Android or iOS apps (the web app works on a phone)

\- A public API for third parties

\- Guaranteed detection of every deepfake method

\- Scanning without an account

\- Stretch idea, not graded: a basic synthetic-voice check for short audio files

