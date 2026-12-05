-- DeepFake Shield database schema (MySQL 8, InnoDB).
-- Generated from api/app/models.py by: python -m scripts.export_schema
-- Do not edit by hand: change the models and export again.

SET NAMES utf8mb4;

CREATE TABLE model_versions (
	id INTEGER UNSIGNED NOT NULL AUTO_INCREMENT, 
	version VARCHAR(40) NOT NULL, 
	architecture VARCHAR(60) NOT NULL, 
	threshold_real NUMERIC(4, 3) NOT NULL DEFAULT '0.350', 
	threshold_fake NUMERIC(4, 3) NOT NULL DEFAULT '0.650', 
	metric_accuracy NUMERIC(5, 4), 
	metric_precision NUMERIC(5, 4), 
	metric_recall NUMERIC(5, 4), 
	metric_f1 NUMERIC(5, 4), 
	metric_auc NUMERIC(5, 4), 
	is_active BOOL NOT NULL DEFAULT false, 
	released_at DATETIME NOT NULL, 
	notes TEXT, 
	PRIMARY KEY (id), 
	UNIQUE (version)
)ENGINE=InnoDB CHARSET=utf8mb4;

CREATE TABLE users (
	id INTEGER UNSIGNED NOT NULL AUTO_INCREMENT, 
	name VARCHAR(120) NOT NULL, 
	email VARCHAR(190) NOT NULL, 
	password_hash VARCHAR(255) NOT NULL, 
	`role` ENUM('user','admin') NOT NULL DEFAULT 'user', 
	is_active BOOL NOT NULL DEFAULT true, 
	created_at DATETIME NOT NULL, 
	last_login_at DATETIME, 
	PRIMARY KEY (id), 
	UNIQUE (email)
)ENGINE=InnoDB CHARSET=utf8mb4;

CREATE TABLE audit_logs (
	id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, 
	actor_id INTEGER UNSIGNED, 
	action VARCHAR(80) NOT NULL, 
	target_type VARCHAR(40), 
	target_id VARCHAR(40), 
	details JSON, 
	created_at DATETIME NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(actor_id) REFERENCES users (id) ON DELETE SET NULL
)ENGINE=InnoDB CHARSET=utf8mb4;
CREATE INDEX ix_audit_logs_created_at ON audit_logs (created_at);

CREATE TABLE scans (
	id INTEGER UNSIGNED NOT NULL AUTO_INCREMENT, 
	public_id VARCHAR(36) NOT NULL, 
	user_id INTEGER UNSIGNED NOT NULL, 
	model_version_id INTEGER UNSIGNED, 
	media_type ENUM('image','video') NOT NULL, 
	original_name VARCHAR(255) NOT NULL, 
	mime_type VARCHAR(80) NOT NULL, 
	size_bytes INTEGER UNSIGNED NOT NULL, 
	storage_key VARCHAR(120), 
	status ENUM('queued','processing','completed','failed') NOT NULL DEFAULT 'queued', 
	label ENUM('real','uncertain','likely_fake'), 
	score NUMERIC(5, 4), 
	explanation TEXT, 
	error_message VARCHAR(255), 
	frames_analysed SMALLINT UNSIGNED NOT NULL DEFAULT 0, 
	faces_found SMALLINT UNSIGNED NOT NULL DEFAULT 0, 
	created_at DATETIME NOT NULL, 
	completed_at DATETIME, 
	file_deleted_at DATETIME, 
	PRIMARY KEY (id), 
	UNIQUE (public_id), 
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
	FOREIGN KEY(model_version_id) REFERENCES model_versions (id)
)ENGINE=InnoDB CHARSET=utf8mb4;
CREATE INDEX ix_scans_user_id_created_at ON scans (user_id, created_at);

CREATE TABLE reports (
	id INTEGER UNSIGNED NOT NULL AUTO_INCREMENT, 
	scan_id INTEGER UNSIGNED NOT NULL, 
	user_id INTEGER UNSIGNED NOT NULL, 
	created_at DATETIME NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(scan_id) REFERENCES scans (id) ON DELETE CASCADE, 
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
)ENGINE=InnoDB CHARSET=utf8mb4;

CREATE TABLE scan_frames (
	id INTEGER UNSIGNED NOT NULL AUTO_INCREMENT, 
	scan_id INTEGER UNSIGNED NOT NULL, 
	frame_index SMALLINT UNSIGNED NOT NULL, 
	time_ms INTEGER UNSIGNED NOT NULL, 
	face_found BOOL NOT NULL, 
	score NUMERIC(5, 4), 
	PRIMARY KEY (id), 
	CONSTRAINT uq_scan_frames_scan_id_frame_index UNIQUE (scan_id, frame_index), 
	FOREIGN KEY(scan_id) REFERENCES scans (id) ON DELETE CASCADE
)ENGINE=InnoDB CHARSET=utf8mb4;
