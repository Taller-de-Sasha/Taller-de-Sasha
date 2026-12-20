-- Registro de anotaciones y suscripciones al boletín (cambio anotarse-con-registro).
-- Aplicar con: wrangler d1 execute anotaciones --remote --file schema.sql

CREATE TABLE IF NOT EXISTS anotaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT,
  plan TEXT NOT NULL,
  grupo TEXT NOT NULL,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL,
  armar TEXT,
  ip TEXT NOT NULL DEFAULT 'desconocida',
  user_agent TEXT,
  intentos INTEGER NOT NULL DEFAULT 1,
  estado TEXT NOT NULL DEFAULT 'pendiente'
);

-- Para el límite de 5 anotaciones por IP en 10 minutos (worker/src/index.js).
CREATE INDEX IF NOT EXISTS anotaciones_ip_recientes ON anotaciones (ip, created_at);
-- Idempotencia: una fila por (correo, plan); reenviar suma intentos (ON CONFLICT).
CREATE UNIQUE INDEX IF NOT EXISTS anotaciones_correo_plan ON anotaciones (correo, plan);

CREATE TABLE IF NOT EXISTS suscripciones_boletin (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT,
  correo TEXT NOT NULL,
  nombre TEXT,
  ip TEXT NOT NULL DEFAULT 'desconocida',
  user_agent TEXT,
  intentos INTEGER NOT NULL DEFAULT 1,
  estado TEXT NOT NULL DEFAULT 'alta'
);

CREATE INDEX IF NOT EXISTS boletin_ip_recientes ON suscripciones_boletin (ip, created_at);
-- Idempotencia: una fila por correo.
CREATE UNIQUE INDEX IF NOT EXISTS boletin_correo ON suscripciones_boletin (correo);
