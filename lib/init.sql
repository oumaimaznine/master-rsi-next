-- ============================================================
--  Script d'initialisation : base de données master_rsi2
--  Université Hassan 1er - FSTS Settat
--  Module : Langage du Web - Pr. Sofia El Amoury  2025-2026
-- ============================================================

CREATE DATABASE IF NOT EXISTS master_rsi2
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE master_rsi2;

-- ── Table etudiants ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS etudiants (
  id        INT(4)        NOT NULL AUTO_INCREMENT,
  login     VARCHAR(20)   COLLATE utf8mb4_general_ci NOT NULL,
  pass      VARCHAR(256)  COLLATE utf8mb4_general_ci NOT NULL,
  nom       VARCHAR(20)   COLLATE utf8mb4_general_ci NOT NULL,
  note1     INT(4)        DEFAULT 0,
  note2     INT(4)        DEFAULT 0,
  moyenne   FLOAT         DEFAULT 0,
  longitude FLOAT         DEFAULT 0,
  latitude  FLOAT         DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY login_unique (login)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ── Table images ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS images (
  id      INT(11)      NOT NULL AUTO_INCREMENT,
  name    VARCHAR(20)  COLLATE utf8mb4_general_ci NOT NULL,
  type    VARCHAR(6)   COLLATE utf8mb4_general_ci NOT NULL,
  size    INT(4)       DEFAULT 0,
  bin_img LONGBLOB,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ── Données de démo ──────────────────────────────────────────
-- Tous les mots de passe = "admin123" (hashés avec bcrypt)
-- Hash généré avec : bcrypt.hashSync('admin123', 10)

INSERT IGNORE INTO etudiants (login, pass, nom, note1, note2, moyenne, longitude, latitude)
VALUES
  ('admin',  '$2b$10$AZy8hQn0a.HJWwryZjzB6u6PX0yuOjmOe7g/qEXl.cnr.9GOi2zVS', 'Admin RSI',      0,  0,  0,    -7.5898, 33.5731),
  ('ahmed',  '$2b$10$AZy8hQn0a.HJWwryZjzB6u6PX0yuOjmOe7g/qEXl.cnr.9GOi2zVS', 'Ahmed Benali',  16, 15, 15.5,  -7.5898, 33.5731),
  ('sara',   '$2b$10$AZy8hQn0a.HJWwryZjzB6u6PX0yuOjmOe7g/qEXl.cnr.9GOi2zVS', 'Sara El Fassi', 14, 13, 13.5,  -5.0112, 34.0209),
  ('anouar', '$2b$10$AZy8hQn0a.HJWwryZjzB6u6PX0yuOjmOe7g/qEXl.cnr.9GOi2zVS', 'Anouar Tazi',   10, 11, 10.5,  -6.8498, 33.9716),
  ('amine',  '$2b$10$AZy8hQn0a.HJWwryZjzB6u6PX0yuOjmOe7g/qEXl.cnr.9GOi2zVS', 'Amine Berrada', 15, 14, 14.5,  -7.9811, 31.6295),
  ('badr',   '$2b$10$AZy8hQn0a.HJWwryZjzB6u6PX0yuOjmOe7g/qEXl.cnr.9GOi2zVS', 'Badr Alaoui',   17, 16, 16.5,  -9.2372, 32.2994);

-- Mot de passe de tous les comptes : admin123
