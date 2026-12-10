# DeepFake Shield: User Manual

This guide is for people who use DeepFake Shield to check their own photos and videos. If you manage accounts, also read the [Admin Manual](admin-manual.md).

## What DeepFake Shield does

You upload a photo or a short video that shows a face. DeepFake Shield looks at the face and tells you whether it looks manipulated, with one of three labels:

| Label | Meaning |
|---|---|
| **Real** | No signs of manipulation were found. |
| **Uncertain** | The signs are mixed. Treat the file with care and check it another way. |
| **Likely Fake** | The face shows strong signs of manipulation. |

Each result also has a **score** from 0% (looks real) to 100% (looks manipulated) and a short explanation in plain language.

> **A result is an estimate, not proof.** Never use it as the only evidence for a decision about a person.

## 1. Create an account and sign in

1. Open the site and choose **Register** in the top bar.
2. Enter your name, your email address and a password of at least 10 characters, then type the password again to confirm it.
3. Choose **Create account**. You are taken to the Sign in page.
4. Enter your email and password and choose **Sign in**.

If you type the wrong password five times, sign-in is paused for 15 minutes to protect your account.

You stay signed in for up to 60 minutes, or until you close the browser tab. To sign out, choose **Sign out** in the top bar. Always sign out on a shared computer.

## 2. Scan a photo or a video

1. In the sidebar, choose **Image Detection**. This page accepts both photos and videos.
2. Drag your file onto the upload area, or choose the button to pick it from your computer.
3. Check the preview, then choose **Start scan**.
4. Wait while the page shows **Uploading…** and then **Analysing…**. A video takes longer than a photo.
5. The result appears on the same page. Choose **View full result** for the details.

**Files you can upload**

| Kind | Types | Limit |
|---|---|---|
| Photo | JPEG, PNG, WebP | 10 MB |
| Video | MP4, WebM, MOV | 50 MB and 30 seconds |

You can start up to 20 scans per hour.

**If the upload is refused**, the page tells you why, for example "Images can be at most 10 MB." Choose a different file and try again.

**If a scan fails**, for example because no face was found, the page shows the reason and a **Try again** button.

> The **Video Detection** and **Audio Detection** pages in the sidebar are previews of features still in development. They do not send your file for analysis. Use **Image Detection** for real scans of photos and videos.

## 3. Read a result

The full result page shows:

- **Detection Result**: the label, and the model version that produced it.
- **Score**: a bar from 0% to 100%.
- **Explanation**: why the system reached this label.
- **Frames** (videos only): a chart of the score for each of the 16 frames sampled from the video. Frames where no face was found are marked.

If you open a result while it is still running, the page updates itself every 2 seconds until it is finished.

## 4. Download a PDF report

On the result page, or next to a scan in **Scan History**, choose **Download PDF**. The report contains the file name, the label, the score, the explanation and, for videos, a table of frames. Reports are only available once a scan has finished.

## 5. Scan History

Choose **Scan History** in the sidebar to see all your scans, newest first.

- Use **Show** to list only one label (for example only Likely Fake).
- Use the page buttons at the bottom when you have many scans.
- Choose a file name to open its result.
- To delete a scan, choose **Delete**, then **Yes, delete**. This cannot be undone.

## 6. Your privacy

- Your uploaded file is deleted from the server as soon as the scan finishes. Only the result is kept.
- Nobody else can see your scans or reports. Administrators can see that your account exists and how many scans it has, but never your files or results.
- You can delete any scan at any time.

## 7. Accessibility

- Every page can be used with a keyboard: **Tab** moves between controls, **Enter** or **Space** activates them.
- Screen readers announce upload progress, errors and the result as soon as they appear, so you do not need to search the page for them.
- Every form field has a label.

## 8. Troubleshooting

| Problem | What to do |
|---|---|
| "That email and password do not match." | Check your email and password. Passwords are case-sensitive. |
| "Too many failed attempts." | Wait 15 minutes, then try again. |
| You are suddenly sent to the Sign in page | Your session expired after 60 minutes. Sign in again. |
| "You have reached the limit of scans per hour." | Wait and try again later. |
| "Something went wrong" | Choose **Try again**, or move to another page from the sidebar. Your scans are not affected. |
| Your account no longer signs in | An administrator may have disabled it. Contact your administrator. |
