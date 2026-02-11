const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'pages.db');
const fs = require('fs');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL DEFAULT 'landing',
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    og_image TEXT DEFAULT '',
    config TEXT DEFAULT '{}',
    content TEXT DEFAULT '[]',
    published INTEGER DEFAULT 1,
    ai_prompt TEXT DEFAULT '',
    seo_title TEXT DEFAULT '',
    seo_description TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )
`);

// Migration: add columns if missing (existing DBs)
const columns = db.prepare("PRAGMA table_info(pages)").all().map(c => c.name);
if (!columns.includes('ai_prompt')) db.exec("ALTER TABLE pages ADD COLUMN ai_prompt TEXT DEFAULT ''");
if (!columns.includes('seo_title')) db.exec("ALTER TABLE pages ADD COLUMN seo_title TEXT DEFAULT ''");
if (!columns.includes('seo_description')) db.exec("ALTER TABLE pages ADD COLUMN seo_description TEXT DEFAULT ''");

module.exports = db;
