const db = require('../src/config/db');

async function migrate() {
  try {
    console.log('Running migration for calendar_notes table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS calendar_notes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        amount NUMERIC(18, 2) DEFAULT 0,
        note_date DATE NOT NULL,
        remind_before_days INTEGER DEFAULT 3,
        color VARCHAR(20) DEFAULT '#A0C4FF',
        note TEXT,
        is_completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_calendar_notes_user_date ON calendar_notes(user_id, note_date);
    `);
    console.log('Migration successful: calendar_notes table created/verified.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
