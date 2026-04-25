-- Real Life Missions — Database Schema
-- Run: mysql -u root -p life_missions < db/schema.sql

CREATE DATABASE IF NOT EXISTS life_missions CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE life_missions;

CREATE TABLE IF NOT EXISTS users (
  id            VARCHAR(36)  NOT NULL PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  username      VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  description   VARCHAR(500) NULL,
  avatar_url    VARCHAR(500) NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS missions (
  id                 VARCHAR(36)  NOT NULL PRIMARY KEY,
  title              VARCHAR(120) NOT NULL,
  description        TEXT         NULL,
  category           VARCHAR(50)  NOT NULL,
  difficulty         ENUM('easy','medium','hard') NOT NULL,
  xp_reward          INT          NOT NULL,
  estimated_minutes  INT          NULL,
  is_active          TINYINT(1)   NOT NULL DEFAULT 1,
  created_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_missions (
  id           VARCHAR(36) NOT NULL PRIMARY KEY,
  user_id      VARCHAR(36) NOT NULL,
  mission_id   VARCHAR(36) NOT NULL,
  status       ENUM('pending','completed','expired') NOT NULL DEFAULT 'pending',
  assigned_at  DATETIME    NOT NULL,
  completed_at DATETIME    NULL,
  expires_at   DATETIME    NOT NULL,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE,
  UNIQUE KEY uq_user_mission_day (user_id, mission_id, expires_at)
);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id            VARCHAR(36) NOT NULL PRIMARY KEY,
  total_xp           INT         NOT NULL DEFAULT 0,
  current_level      INT         NOT NULL DEFAULT 1,
  xp_to_next_level   INT         NOT NULL DEFAULT 100,
  streak             INT         NOT NULL DEFAULT 0,
  last_activity_date DATETIME    NULL,
  updated_at         DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Seed: sample missions
INSERT IGNORE INTO missions (id, title, description, category, difficulty, xp_reward, estimated_minutes) VALUES
  ('m-easy-1',   'Take a 10-minute walk',        'Go outside and walk for at least 10 minutes.',  'health',       'easy',   20, 10),
  ('m-easy-2',   'Drink 8 glasses of water',      'Stay hydrated throughout the day.',             'health',       'easy',   15, 5),
  ('m-medium-1', 'Read for 30 minutes',           'Read any book or article for 30 minutes.',      'learning',     'medium', 50, 30),
  ('m-medium-2', 'Complete a work task',          'Finish one pending task from your to-do list.', 'productivity', 'medium', 60, 45),
  ('m-hard-1',   'Exercise for 45 minutes',       'Do a full workout session.',                    'health',       'hard',   100, 45),
  ('m-hard-2',   'Learn something new for 1 hour','Spend an hour studying a new skill.',           'learning',     'hard',   120, 60);
