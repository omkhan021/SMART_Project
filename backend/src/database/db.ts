import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { logger } from '../utils/logger';

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
}

export async function initDatabase(): Promise<void> {
  const dbPath = process.env.DATABASE_PATH || './data/smart.db';
  const dbDir = path.dirname(dbPath);

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      platform TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      error TEXT,
      total_comments INTEGER DEFAULT 0,
      processed_comments INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      job_id TEXT NOT NULL,
      platform_id TEXT,
      username TEXT,
      display_name TEXT,
      content TEXT NOT NULL,
      timestamp DATETIME,
      likes INTEGER DEFAULT 0,
      replies_count INTEGER DEFAULT 0,
      sentiment TEXT,
      sentiment_score REAL,
      location TEXT,
      gender TEXT,
      age_range TEXT,
      profile_url TEXT,
      avatar_url TEXT,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS job_summary (
      job_id TEXT PRIMARY KEY,
      positive_pct REAL DEFAULT 0,
      negative_pct REAL DEFAULT 0,
      neutral_pct REAL DEFAULT 0,
      avg_sentiment_score REAL DEFAULT 0,
      top_keywords TEXT,
      demographics_data TEXT,
      timeline_data TEXT,
      location_data TEXT,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_comments_job_id ON comments(job_id);
    CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
  `);

  logger.info('Database initialized successfully');
}
