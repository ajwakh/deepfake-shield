// web/src/mocks/handlers.js
// Mock API built exactly from docs/api-contract.md.
// Demo accounts: user@example.test and admin@example.test,
// both with the password demo-pass-1234
import { http, HttpResponse } from "msw";

const MODEL_VERSION = "effnet-b0-v1";
const THRESHOLD_REAL = 0.35;
const THRESHOLD_FAKE = 0.65;

// ---------- in-memory data ----------

const users = [
  { id: 1, name: "Demo User", email: "user@example.test", password: "demo-pass-1234", role: "user", is_active: true, created_at: "2026-11-01T09:00:00Z", last_login_at: null },
  { id: 2, name: "Demo Admin", email: "admin@example.test", password: "demo-pass-1234", role: "admin", is_active: true, created_at: "2026-11-01T09:00:00Z", last_login_at: null },
];
let nextUserId = 3;

const logs = [
  { id: 1, actor: "admin@example.test", action: "model.activated", target: "effnet-b0-v1", created_at: "2026-11-02T10:00:00Z" },
  { id: 2, actor: "system", action: "scan.failed", target: "scan", created_at: "2026-11-05T14:30:00Z" },
];

const models = [
  { id: 1, version: "effnet-b0-v1", architecture: "EfficientNet-B0", threshold_real: 0.35, threshold_fake: 0.65, metric_accuracy: 0.91, metric_precision: 0.9, metric_recall: 0.92, metric_f1: 0.91, metric_auc: 0.96, is_active: true, released_at: "2026-11-01T00:00:00Z", notes: "First release." },
  { id: 2, version: "effnet-b0-v2", architecture: "EfficientNet-B0", threshold_real: 0.3, threshold_fake: 0.7, metric_accuracy: 0.93, metric_precision: 0.92, metric_recall: 0.93, metric_f1: 0.92, metric_auc: 0.97, is_active: false, released_at: "2026-11-20T00:00:00Z", notes: "More training data." },
];

// ---------- helpers ----------

const iso = (ms) => new Date(ms).toISOString();

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
    created_at: user.created_at,
  };
}

function labelFor(score) {
  if (score < THRESHOLD_REAL) return "real";
  if (score < THRESHOLD_FAKE) return "uncertain";
  return "likely_fake";
}

function scoreFromName(name) {
  let sum = 0;
  for (const char of name) sum += char.charCodeAt(0);
  return Math.min(0.95, Math.max(0.05, (sum % 100) / 100));
}

function makeFrames(count, score) {
  const frames = [];
  for (let i = 0; i < count; i += 1) {
    const wobble = ((i % 3) - 1) * 0.05;
    frames.push({
      index: i,
      time_ms: i * 1000,
      face_found: true,
      score: Math.min(1, Math.max(0, Number((score + wobble).toFixed(2)))),
    });
  }
  return frames;
}

function explain(frames) {
  const above = frames.filter((f) => f.score >= THRESHOLD_FAKE).length;
  const highest = Math.max(...frames.map((f) => f.score));
  return `A face was found in ${frames.length} of ${frames.length} frames. ${above} of them scored above ${THRESHOLD_FAKE}, the highest at ${highest}.`;
}

function completeRecord(record) {
  const { data } = record;
  const score = scoreFromName(data.original_name);
  record.frames = makeFrames(data.media_type === "video" ? 16 : 1, score);
  data.status = "completed";
  data.score = score;
  data.label = labelFor(score);
  data.explanation = explain(record.frames);
  data.frames_analysed = record.frames.length;
  data.faces_found = record.frames.length;
  data.model_version = MODEL_VERSION;
  data.completed_at = iso(Date.now());
}

function makeCompletedRecord(ownerId, name, mediaType, score, minutesAgo) {
  const createdMs = Date.now() - minutesAgo * 60000;
  const frames = makeFrames(mediaType === "video" ? 16 : 1, score);
  return {
    ownerId,
    createdMs,
    failsOnPurpose: false,
    frames,
    data: {
      id: crypto.randomUUID(),
      status: "completed",
      media_type: mediaType,
      original_name: name,
      label: labelFor(score),
      score,
      explanation: explain(frames),
      frames_analysed: frames.length,
      faces_found: frames.length,
      model_version: MODEL_VERSION,
      created_at: iso(createdMs),
      completed_at: iso(createdMs + 20000),
      error: null,
    },
  };
}

const scans = [
  makeCompletedRecord(1, "holiday.jpg", "image", 0.12, 600),
  makeCompletedRecord(1, "interview.mp4", "video", 0.82, 400),
  makeCompletedRecord(1, "profile.png", "image", 0.5, 300),
  makeCompletedRecord(1, "clip.webm", "video", 0.2, 120),
  makeCompletedRecord(1, "news.mp4", "video", 0.71, 30),
];

// A new scan moves queued -> processing -> completed (or failed) over time,
// so the polling in the web app has something real to watch.
function advance(record) {
  const { data } = record;
  if (data.status === "completed" || data.status === "failed") return;

  const elapsed = Date.now() - record.createdMs;
  if (elapsed < 2000) {
    data.status = "queued";
  } else if (elapsed < 5000) {
    data.status = "processing";
  } else if (record.failsOnPurpose) {
    data.status = "failed";
    data.error = "The file could not be analysed.";
    data.completed_at = iso(Date.now());
  } else {
    completeRecord(record);
  }
}

function serialize(record, withFrames) {
  advance(record);
  return withFrames ? { ...record.data, frames: record.frames } : record.data;
}

function currentUser(request) {
  const header = request.headers.get("Authorization") ?? "";
  const match = /^Bearer mock-token-(\d+)$/.exec(header);
  if (!match) return null;
  const user = users.find((u) => u.id === Number(match[1]));
  return user && user.is_active ? user : null;
}

function paginate(items, url) {
  const page = Number(url.searchParams.get("page") ?? 1);
  const pageSize = Number(url.searchParams.get("page_size") ?? 10);
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page,
    page_size: pageSize,
  };
}

const unauthorized = () =>
  HttpResponse.json({ detail: "Not authenticated." }, { status: 401 });
const forbidden = () =>
  HttpResponse.json({ detail: "Admin access required." }, { status: 403 });
const scanNotFound = () =>
  HttpResponse.json({ detail: "Scan not found." }, { status: 404 });


// A small real PDF (one page of text) for the mock report, so the download can be checked by eye.
function demoPdf(lines) {
  const ascii = (text) => String(text).replace(/[^\x20-\x7e]/g, "?").replace(/([\\()])/g, "\\$1");
  const text = lines
    .map((line, i) => `${i === 0 ? "" : "0 -26 Td "}(${ascii(line)}) Tj`)
    .join("\n");
  const stream = `BT /F1 14 Tf 40 240 Td\n${text}\nET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 300] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

function findOwnScan(user, id) {
  return scans.find((r) => r.data.id === id && r.ownerId === user.id);
}

// ---------- handlers ----------

export const handlers = [
  // Health
  http.get("*/api/health", () =>
    HttpResponse.json({ status: "ok", model_version: MODEL_VERSION })
  ),

  // Accounts
  http.post("*/api/auth/register", async ({ request }) => {
    const body = await request.json();

    if (!body.password || body.password.length < 10) {
      return HttpResponse.json(
        {
          detail: [
            {
              loc: ["body", "password"],
              msg: "String should have at least 10 characters",
              type: "string_too_short",
            },
          ],
        },
        { status: 422 }
      );
    }

    const email = String(body.email ?? "").toLowerCase();
    if (users.some((u) => u.email === email)) {
      return HttpResponse.json(
        { detail: "An account with that email already exists." },
        { status: 409 }
      );
    }

    const user = {
      id: nextUserId,
      name: body.name,
      email,
      password: body.password,
      role: "user",
      is_active: true,
      created_at: iso(Date.now()),
      last_login_at: null,
    };
    nextUserId += 1;
    users.push(user);
    return HttpResponse.json(publicUser(user), { status: 201 });
  }),

  http.post("*/api/auth/login", async ({ request }) => {
    const body = await request.json();
    const email = String(body.email ?? "").toLowerCase();
    const user = users.find((u) => u.email === email);

    if (!user || !user.is_active || user.password !== body.password) {
      return HttpResponse.json(
        { detail: "That email and password do not match." },
        { status: 401 }
      );
    }

    user.last_login_at = iso(Date.now());
    return HttpResponse.json({
      access_token: `mock-token-${user.id}`,
      token_type: "bearer",
      expires_in: 3600,
      user: publicUser(user),
    });
  }),

  http.get("*/api/auth/me", ({ request }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();
    return HttpResponse.json(publicUser(user));
  }),

  // Scans
  http.post("*/api/scans", async ({ request }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();

    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") {
      return HttpResponse.json(
        { detail: [{ loc: ["body", "file"], msg: "Field required", type: "missing" }] },
        { status: 422 }
      );
    }

    const isImage = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
    const isVideo = ["video/mp4", "video/webm", "video/quicktime"].includes(file.type);
    if (!isImage && !isVideo) {
      return HttpResponse.json(
        { detail: "That file type is not accepted." },
        { status: 415 }
      );
    }

    const record = {
      ownerId: user.id,
      createdMs: Date.now(),
      // A file whose name contains "fail" ends in the failed status.
      failsOnPurpose: file.name.toLowerCase().includes("fail"),
      frames: [],
      data: {
        id: crypto.randomUUID(),
        status: "queued",
        media_type: isVideo ? "video" : "image",
        original_name: file.name,
        label: null,
        score: null,
        explanation: null,
        frames_analysed: 0,
        faces_found: 0,
        model_version: null,
        created_at: iso(Date.now()),
        completed_at: null,
        error: null,
      },
    };
    scans.push(record);
    return HttpResponse.json(record.data, { status: 202 });
  }),

  http.get("*/api/scans", ({ request }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();

    const url = new URL(request.url);
    const label = url.searchParams.get("label");

    const mine = scans
      .filter((r) => r.ownerId === user.id)
      .map((r) => serialize(r, false))
      .filter((s) => !label || s.label === label)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    return HttpResponse.json(paginate(mine, url));
  }),

  http.get("*/api/scans/:id/report", ({ request, params }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();

    const record = findOwnScan(user, params.id);
    if (!record) return scanNotFound();
    if (serialize(record, false).status !== "completed") {
      return HttpResponse.json(
        { detail: "The report is available once the scan has completed." },
        { status: 409 }
      );
    }

    const result = record.data;
    const pdf = demoPdf([
      "DeepFake Shield report (demo mode)",
      `File: ${result.original_name}`,
      `Result: ${result.label} (score ${Math.round(result.score * 100)}%)`,
      "This is a sample PDF from the mock API.",
      "This result is an estimate, not proof.",
    ]);
    return new HttpResponse(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="report-${record.data.id}.pdf"`,
      },
    });
  }),

  http.get("*/api/scans/:id", ({ request, params }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();

    const record = findOwnScan(user, params.id);
    if (!record) return scanNotFound();
    return HttpResponse.json(serialize(record, true));
  }),

  http.delete("*/api/scans/:id", ({ request, params }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();

    const record = findOwnScan(user, params.id);
    if (!record) return scanNotFound();
    scans.splice(scans.indexOf(record), 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // Admin
  http.get("*/api/admin/stats", ({ request }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();
    if (user.role !== "admin") return forbidden();

    const all = scans.map((r) => serialize(r, false));
    const byDay = {};
    const byLabel = { real: 0, uncertain: 0, likely_fake: 0 };
    for (const scan of all) {
      const day = scan.created_at.slice(0, 10);
      byDay[day] = (byDay[day] ?? 0) + 1;
      if (scan.label) byLabel[scan.label] += 1;
    }

    return HttpResponse.json({
      totals: {
        users: users.length,
        scans: all.length,
        completed: all.filter((s) => s.status === "completed").length,
        failed: all.filter((s) => s.status === "failed").length,
      },
      by_day: Object.entries(byDay).map(([day, count]) => ({ day, scans: count })),
      by_label: byLabel,
    });
  }),

  http.get("*/api/admin/users", ({ request }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();
    if (user.role !== "admin") return forbidden();

    const url = new URL(request.url);
    const query = (url.searchParams.get("query") ?? "").toLowerCase();
    const matching = users
      .filter(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query)
      )
      .map((u) => ({
        ...publicUser(u),
        scan_count: scans.filter((r) => r.ownerId === u.id).length,
        last_login_at: u.last_login_at,
      }));

    return HttpResponse.json(paginate(matching, url));
  }),

  http.patch("*/api/admin/users/:id", async ({ request, params }) => {
    const admin = currentUser(request);
    if (!admin) return unauthorized();
    if (admin.role !== "admin") return forbidden();

    const target = users.find((u) => u.id === Number(params.id));
    if (!target) {
      return HttpResponse.json({ detail: "User not found." }, { status: 404 });
    }

    const changes = await request.json();
    const disablesSelf = changes.is_active === false && target.id === admin.id;
    const demotesSelf = changes.role === "user" && target.id === admin.id;
    if (disablesSelf || demotesSelf) {
      return HttpResponse.json(
        { detail: "You cannot disable or demote your own account." },
        { status: 409 }
      );
    }

    if (typeof changes.is_active === "boolean") target.is_active = changes.is_active;
    if (changes.role === "user" || changes.role === "admin") target.role = changes.role;

    logs.unshift({
      id: logs.length + 1,
      actor: admin.email,
      action: "user.updated",
      target: target.email,
      created_at: iso(Date.now()),
    });
    return HttpResponse.json(publicUser(target));
  }),

  http.get("*/api/admin/logs", ({ request }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();
    if (user.role !== "admin") return forbidden();
    return HttpResponse.json(paginate(logs, new URL(request.url)));
  }),

  http.get("*/api/admin/model-versions", ({ request }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();
    if (user.role !== "admin") return forbidden();
    return HttpResponse.json(models);
  }),

  http.post("*/api/admin/model-versions/:id/activate", ({ request, params }) => {
    const user = currentUser(request);
    if (!user) return unauthorized();
    if (user.role !== "admin") return forbidden();

    const target = models.find((m) => m.id === Number(params.id));
    if (!target) {
      return HttpResponse.json({ detail: "Model version not found." }, { status: 404 });
    }
    for (const model of models) model.is_active = model.id === target.id;
    return HttpResponse.json(target);
  }),
];