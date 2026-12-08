import pool from './db.js';

async function createGameEntry(userId, igdbId, title, coverImageId, releaseYear) {
    const result = await pool.query(
        `INSERT INTO game_entries (user_id, igdb_id, title, cover_image_id, release_year)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [userId, igdbId, title, coverImageId, releaseYear]
    );
    return result.rows[0];
}

async function getGameEntryById(id, userId) {
    const result = await pool.query(`SELECT * FROM game_entries WHERE id = $1 AND user_id = $2`, [id, userId]);
    return result.rows[0];
}

async function getGameEntriesByUserId(userId) {
    const result = await pool.query(
        `SELECT * FROM game_entries WHERE user_id = $1 ORDER BY created_at DESC`,
        [userId]
    );
    return result.rows;
}

async function getGameEntriesByStatus(userId, status) {
    const result = await pool.query(
        `SELECT * FROM game_entries WHERE user_id = $1 AND status = $2 ORDER BY created_at DESC`,
        [userId, status]
    );
    return result.rows;
}

async function getGameEntryStats(userId) {
    const result = await pool.query(
        `SELECT COUNT(*) as count, status, SUM(hours_played) as hours FROM game_entries WHERE user_id = $1 GROUP BY status`,
        [userId]
    );
    return result.rows;
}

async function updateGameEntry(id, userId, updates) {
    const result = await pool.query(
        `UPDATE game_entries SET
            status = $3,
            hours_played = $4,
            rating = $5,
            notes = $6,
            updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [id, userId, updates.status, updates.hoursPlayed, updates.rating, updates.notes]
    );
    return result.rows[0];
}

async function deleteGameEntry(id, userId) {
    const result = await pool.query(`DELETE FROM game_entries WHERE id = $1 AND user_id = $2 RETURNING *`, [id, userId]);
    return result.rows[0];
}

export {
    createGameEntry,
    getGameEntryById,
    getGameEntriesByUserId,
    getGameEntriesByStatus,
    getGameEntryStats,
    updateGameEntry,
    deleteGameEntry
};