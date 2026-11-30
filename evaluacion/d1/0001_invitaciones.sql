-- Metriqa: sistema independiente de evaluaciones mediante enlace individual.
-- Ejecutar SOLAMENTE en base D1 QA_DB del proyecto de pruebas (no Firestore).
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS qa_invites (
 id TEXT PRIMARY KEY,
 token_hash TEXT NOT NULL UNIQUE,
 label TEXT NOT NULL,
 initials TEXT,
 versions TEXT NOT NULL,
 created_at TEXT NOT NULL,
 expires_at TEXT NOT NULL,
 active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
 revoked_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_qa_invites_active ON qa_invites(active,expires_at);

CREATE TABLE IF NOT EXISTS qa_reviews (
 invite_id TEXT NOT NULL REFERENCES qa_invites(id) ON DELETE RESTRICT,
 version TEXT NOT NULL CHECK (version IN ('full','initial')),
 item_id TEXT NOT NULL,
 result TEXT NOT NULL CHECK (result IN ('pending','passed','issue','blocked','na')),
 rating INTEGER CHECK (rating IS NULL OR (rating BETWEEN 1 AND 5)),
 comment TEXT NOT NULL DEFAULT '',
 updated_at TEXT NOT NULL,
 PRIMARY KEY(invite_id,version,item_id)
);
CREATE INDEX IF NOT EXISTS idx_qa_reviews_version ON qa_reviews(version,item_id);

-- Auditoría histórica: cada modificación queda registrada con las iniciales declaradas.
CREATE TABLE IF NOT EXISTS qa_review_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 invite_id TEXT NOT NULL REFERENCES qa_invites(id) ON DELETE RESTRICT,
 initials TEXT NOT NULL,
 version TEXT NOT NULL,
 item_id TEXT NOT NULL,
 result TEXT NOT NULL,
 rating INTEGER,
 comment TEXT NOT NULL,
 recorded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_qa_review_events_invite ON qa_review_events(invite_id,recorded_at);

-- Registro central de incorporación a pruebas y publicación, solo administra el propietario.
CREATE TABLE IF NOT EXISTS qa_changes (
 id TEXT PRIMARY KEY,
 item_id TEXT NOT NULL,
 version TEXT NOT NULL CHECK (version IN ('full','initial')),
 description TEXT NOT NULL,
 reference TEXT NOT NULL,
 test_url TEXT NOT NULL,
 test_at TEXT,
 public_at TEXT,
 recorded_at TEXT NOT NULL,
 CHECK (public_at IS NULL OR (test_at IS NOT NULL AND public_at >= test_at))
);
CREATE INDEX IF NOT EXISTS idx_qa_changes_by_version ON qa_changes(version,item_id);
