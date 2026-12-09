//based on next-ssr example in CSC372 class
import pg from 'pg'
const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
});

const client = await pool.connect();
try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(37201)');
    await client.query(`CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        github_id VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE,
        name VARCHAR(255),
        avatar_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await client.query(`CREATE TABLE IF NOT EXISTS game_entries (
        id  SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL references users(id) ON DELETE CASCADE,
        igdb_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        cover_image_id TEXT,
        release_year INT,
        status TEXT NOT NULL default 'backlog' CHECK (status IN ('backlog', 'playing', 'completed', 'dropped')),
        hours_played NUMERIC(7,1) NOT NULL default 0 check (hours_played >= 0),
        rating INTEGER check (rating > 0 and rating <= 10),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (user_id, igdb_id)
    )`);
    await client.query('COMMIT');
} catch (error) {
    await client.query('ROLLBACK');
    throw error;
} finally {
    client.release();
}

export default pool;