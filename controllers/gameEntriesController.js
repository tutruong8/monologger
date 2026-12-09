import {
    createGameEntry,
    getGameEntryById,
    getGameEntriesByUserId,
    getGameEntriesByStatus,
    getGameEntryStats,
    updateGameEntry,
    deleteGameEntry
  } from '../model/gameEntriesModel.js';

import {getGame} from '@/lib/igdb.js';

import {createHttpError} from '@/lib/httpError';

const statuses = ['backlog', 'playing', 'completed', 'dropped'];

function validateId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError(400, 'Invalid id');
  }
  return id;
}

function validateEdit(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createHttpError(400, 'Invalid game entry');
  }

  const { status, hoursPlayed, rating, notes } = body;
  if (!statuses.includes(status)) {
    throw createHttpError(400, 'Invalid status');
  }
  if (typeof hoursPlayed !== 'number' || !Number.isFinite(hoursPlayed) ||
      hoursPlayed < 0 || hoursPlayed > 100000) {
    throw createHttpError(400, 'Invalid hoursPlayed');
  }

  const normalizedRating = rating === undefined || rating === '' ? null : rating;
  if (normalizedRating !== null &&
      (!Number.isInteger(normalizedRating) || normalizedRating < 1 || normalizedRating > 10)) {
    throw createHttpError(400, 'Invalid rating');
  }
  if (notes !== undefined && notes !== null &&
      (typeof notes !== 'string' || notes.length > 2000)) {
    throw createHttpError(400, 'Invalid notes');
  }

  return { status, hoursPlayed, rating: normalizedRating, notes: notes ?? null };
}

async function list(user, status) {
  if (!status){
    return getGameEntriesByUserId(user.id);
  } else if (statuses.includes(status)) {
    return getGameEntriesByStatus(user.id, status);
  } else {
    throw createHttpError(400, 'Invalid status');
}
}

async function stats(user) {
  return getGameEntryStats(user.id);
}

async function getOne(user, id) {
  const gameEntry = await getGameEntryById(validateId(id), user.id);
  if (!gameEntry) {
    throw createHttpError(404, `Game not found`);
  }
  return gameEntry;
}

async function add(user, body) {
  const igdbId = validateId(body.igdbId);
  const game = await getGame(igdbId);
  if (!game) {
    throw createHttpError(404, 'Game not found on IGDB');
  }
  try {
    const newGameEntry = await createGameEntry(
      user.id,
      igdbId,
      game.title,
      game.coverImageId,
      game.releaseYear
    );
    return newGameEntry;
  } catch (error) {
    if (error.code === '23505') { 
      throw createHttpError(409, `Already in your collection`);
    } else {
      throw error;
    }
}
}

async function update(user, id, body) {
  const updates = validateEdit(body);
  const gameEntry = await getOne(user, id);
  return updateGameEntry(gameEntry.id, user.id, updates);
}

async function remove(user, id) {
  const gameEntry = await getOne(user, id);
  return deleteGameEntry(gameEntry.id, user.id);
}

export {
    list, stats, getOne, add, update, remove
}