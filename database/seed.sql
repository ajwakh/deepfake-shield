-- DeepFake Shield demo data. Load after schema.sql.
-- Both accounts use the demo password: demo-pass-1234
-- Invented data only: no real person, no real password.

SET NAMES utf8mb4;

INSERT INTO users (id, name, email, password_hash, role, is_active, created_at) VALUES
  (1, 'Demo User', 'user@example.test', '$argon2id$v=19$m=65536,t=3,p=4$LL1O+c7vNxiEr2fgLzwicg$8rxkJTaWF8/7kcOsRZpTHt+Tqsa1HETZ+xzC1dPlXWw', 'user', TRUE, '2026-11-01 09:00:00'),
  (2, 'Demo Admin', 'admin@example.test', '$argon2id$v=19$m=65536,t=3,p=4$LL1O+c7vNxiEr2fgLzwicg$8rxkJTaWF8/7kcOsRZpTHt+Tqsa1HETZ+xzC1dPlXWw', 'admin', TRUE, '2026-11-01 09:00:00');

INSERT INTO model_versions (id, version, architecture, threshold_real, threshold_fake, metric_accuracy, metric_precision, metric_recall, metric_f1, metric_auc, is_active, released_at, notes) VALUES
  (1, 'effnet-b0-v1', 'EfficientNet-B0', 0.35, 0.65, 0.91, 0.9, 0.92, 0.91, 0.96, TRUE, '2026-11-01 09:00:00', 'Demo model version used by the seed data.');

INSERT INTO scans (id, public_id, user_id, model_version_id, media_type, original_name, mime_type, size_bytes, storage_key, status, label, score, explanation, frames_analysed, faces_found, created_at, completed_at, file_deleted_at) VALUES
  (1, '6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e01', 1, 1, 'image', 'holiday.jpg', 'image/jpeg', 480000, NULL, 'completed', 'real', 0.06, 'A face was found in 1 of 1 frame. 0 of them scored above 0.65, the highest at 0.06. This is a demo score: the trained model is added in Week 5.', 1, 1, '2026-11-03 10:15:00', '2026-11-03 10:15:30', '2026-11-03 10:15:30'),
  (2, '6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e02', 1, 1, 'video', 'interview.mp4', 'video/mp4', 8400000, NULL, 'completed', 'likely_fake', 0.8575, 'A face was found in 15 of 16 frames. 15 of them scored above 0.65, the highest at 0.88. This is a demo score: the trained model is added in Week 5.', 16, 15, '2026-11-05 14:02:00', '2026-11-05 14:02:30', '2026-11-05 14:02:30'),
  (3, '6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e03', 1, 1, 'image', 'profile.png', 'image/jpeg', 480000, NULL, 'completed', 'uncertain', 0.44, 'A face was found in 1 of 1 frame. 0 of them scored above 0.65, the highest at 0.44. This is a demo score: the trained model is added in Week 5.', 1, 1, '2026-11-08 09:40:00', '2026-11-08 09:40:30', '2026-11-08 09:40:30'),
  (4, '6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e04', 1, 1, 'video', 'family-clip.webm', 'video/mp4', 8400000, NULL, 'completed', 'real', 0.2375, 'A face was found in 16 of 16 frames. 0 of them scored above 0.65, the highest at 0.26. This is a demo score: the trained model is added in Week 5.', 16, 16, '2026-11-10 18:30:00', '2026-11-10 18:30:30', '2026-11-10 18:30:30'),
  (5, '6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e05', 1, 1, 'video', 'news-segment.mp4', 'video/mp4', 8400000, NULL, 'completed', 'likely_fake', 0.7475, 'A face was found in 15 of 16 frames. 15 of them scored above 0.65, the highest at 0.77. This is a demo score: the trained model is added in Week 5.', 16, 15, '2026-11-12 11:05:00', '2026-11-12 11:05:30', '2026-11-12 11:05:30'),
  (6, '6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e06', 1, 1, 'image', 'selfie.jpg', 'image/jpeg', 480000, NULL, 'completed', 'likely_fake', 0.87, 'A face was found in 1 of 1 frame. 1 of them scored above 0.65, the highest at 0.87. This is a demo score: the trained model is added in Week 5.', 1, 1, '2026-11-14 16:45:00', '2026-11-14 16:45:30', '2026-11-14 16:45:30');

INSERT INTO scan_frames (scan_id, frame_index, time_ms, face_found, score) VALUES
  (1, 0, 0, TRUE, 0.06),
  (2, 0, 0, TRUE, 0.76),
  (2, 1, 1000, TRUE, 0.82),
  (2, 2, 2000, TRUE, 0.87),
  (2, 3, 3000, TRUE, 0.79),
  (2, 4, 4000, TRUE, 0.86),
  (2, 5, 5000, TRUE, 0.8),
  (2, 6, 6000, TRUE, 0.88),
  (2, 7, 7000, FALSE, NULL),
  (2, 8, 8000, TRUE, 0.76),
  (2, 9, 9000, TRUE, 0.82),
  (2, 10, 10000, TRUE, 0.87),
  (2, 11, 11000, TRUE, 0.79),
  (2, 12, 12000, TRUE, 0.86),
  (2, 13, 13000, TRUE, 0.8),
  (2, 14, 14000, TRUE, 0.88),
  (2, 15, 15000, TRUE, 0.77),
  (3, 0, 0, TRUE, 0.44),
  (4, 0, 0, TRUE, 0.14),
  (4, 1, 1000, TRUE, 0.2),
  (4, 2, 2000, TRUE, 0.25),
  (4, 3, 3000, TRUE, 0.17),
  (4, 4, 4000, TRUE, 0.24),
  (4, 5, 5000, TRUE, 0.18),
  (4, 6, 6000, TRUE, 0.26),
  (4, 7, 7000, TRUE, 0.15),
  (4, 8, 8000, TRUE, 0.14),
  (4, 9, 9000, TRUE, 0.2),
  (4, 10, 10000, TRUE, 0.25),
  (4, 11, 11000, TRUE, 0.17),
  (4, 12, 12000, TRUE, 0.24),
  (4, 13, 13000, TRUE, 0.18),
  (4, 14, 14000, TRUE, 0.26),
  (4, 15, 15000, TRUE, 0.15),
  (5, 0, 0, TRUE, 0.65),
  (5, 1, 1000, TRUE, 0.71),
  (5, 2, 2000, TRUE, 0.76),
  (5, 3, 3000, FALSE, NULL),
  (5, 4, 4000, TRUE, 0.75),
  (5, 5, 5000, TRUE, 0.69),
  (5, 6, 6000, TRUE, 0.77),
  (5, 7, 7000, TRUE, 0.66),
  (5, 8, 8000, TRUE, 0.65),
  (5, 9, 9000, TRUE, 0.71),
  (5, 10, 10000, TRUE, 0.76),
  (5, 11, 11000, TRUE, 0.68),
  (5, 12, 12000, TRUE, 0.75),
  (5, 13, 13000, TRUE, 0.69),
  (5, 14, 14000, TRUE, 0.77),
  (5, 15, 15000, TRUE, 0.66),
  (6, 0, 0, TRUE, 0.87);

INSERT INTO audit_logs (actor_id, action, target_type, target_id, created_at) VALUES
  (2, 'model.activated', 'model_version', '1', '2026-11-01 09:05:00');
