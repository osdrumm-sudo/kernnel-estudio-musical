-- Sesiones independientes para un enlace compartido; no borra tablas anteriores.
CREATE TABLE IF NOT EXISTS qa_evaluator_sessions (
 id TEXT PRIMARY KEY,
 invite_id TEXT NOT NULL REFERENCES qa_invites(id) ON DELETE RESTRICT,
 token_hash TEXT NOT NULL UNIQUE,
 initials TEXT NOT NULL CHECK(length(initials) BETWEEN 2 AND 5),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_qa_sessions_invite ON qa_evaluator_sessions(invite_id);
CREATE TABLE IF NOT EXISTS qa_session_reviews (
 session_id TEXT NOT NULL REFERENCES qa_evaluator_sessions(id) ON DELETE RESTRICT,
 version TEXT NOT NULL CHECK(version IN ('full','initial')),
 item_id TEXT NOT NULL,
 result TEXT NOT NULL CHECK(result IN ('pending','passed','issue','blocked','na')),
 rating INTEGER CHECK(rating IS NULL OR rating BETWEEN 1 AND 5),
 comment TEXT NOT NULL DEFAULT '' CHECK(length(comment)<=1000),
 updated_at TEXT NOT NULL,
 PRIMARY KEY(session_id,version,item_id)
);
CREATE TABLE IF NOT EXISTS qa_session_review_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 session_id TEXT NOT NULL REFERENCES qa_evaluator_sessions(id) ON DELETE RESTRICT,
 initials TEXT NOT NULL,
 version TEXT NOT NULL CHECK(version IN ('full','initial')),
 item_id TEXT NOT NULL,
 result TEXT NOT NULL CHECK(result IN ('pending','passed','issue','blocked','na')),
 rating INTEGER CHECK(rating IS NULL OR rating BETWEEN 1 AND 5),
 comment TEXT NOT NULL CHECK(length(comment)<=1000),
 recorded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_qa_session_events ON qa_session_review_events(session_id,recorded_at);

