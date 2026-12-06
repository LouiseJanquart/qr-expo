-- Schéma de la base QR Expo (PostgreSQL, hébergé sur Neon).
-- À lancer une fois sur une base vide : psql "$DATABASE_URL" -f db/schema.sql
CREATE TABLE IF NOT EXISTS pieces (
  id INTEGER PRIMARY KEY CHECK (id BETWEEN 1 AND 100),
  is_taken BOOLEAN NOT NULL DEFAULT FALSE,
  adopter_name TEXT,
  city TEXT,
  adopted_at TIMESTAMPTZ
);

-- Les 100 emplacements, libres au départ.
INSERT INTO pieces (id) SELECT generate_series(1, 100) ON CONFLICT DO NOTHING;
