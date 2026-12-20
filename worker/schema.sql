-- Registro de anotaciones al taller (cambio anotarse-con-registro).
-- Aplicar con: wrangler d1 execute anotaciones --remote --file schema.sql

CREATE TABLE IF NOT EXISTS anotaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  plan TEXT NOT NULL,
  grupo TEXT NOT NULL,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL,
  armar TEXT,
  ip TEXT NOT NULL DEFAULT 'desconocida',
  user_agent TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente'
);

-- Para el límite de 5 anotaciones por IP en 10 minutos (worker/src/index.js).
CREATE INDEX IF NOT EXISTS anotaciones_ip_recientes ON anotaciones (ip, created_at);
