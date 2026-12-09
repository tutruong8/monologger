import {createHttpError} from '@/lib/httpError';

let token = null;
let tokenExpirationTime = 0;

async function getToken() {
    const currentTime = Date.now();
    if (token && currentTime < tokenExpirationTime) {
        return token;
    }
    const params = new URLSearchParams({
        client_id: process.env.TWITCH_CLIENT_ID,
        client_secret: process.env.TWITCH_CLIENT_SECRET,
        grant_type: 'client_credentials'
    });
    const response = await fetch('https://id.twitch.tv/oauth2/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
    });
    if (!response.ok) {
        throw createHttpError(502, 'Failed to obtain IGDB access token');
    }
    const data = await response.json();
    token = data.access_token;
    tokenExpirationTime = Date.now() + (data.expires_in * 1000 - 60000);
    return token;
}

async function igdbRequest(endpoint, query, retried = false) {
    const accessToken = await getToken();
    let response;
    try {
        response = await fetch(`https://api.igdb.com/v4/${endpoint}`, {
        method: 'POST',
        headers: {
            'Client-ID': process.env.TWITCH_CLIENT_ID,
            'Authorization': `Bearer ${accessToken}`,
        },
        body: query
    });
    } catch (error) {
        throw createHttpError(502, 'Failed to fetch data from IGDB API');
    }
    if (response.status === 401) {
        token = null;
        if (!retried) {
            return igdbRequest(endpoint, query, true);
        }
    }
    if (!response.ok) {
        console.error(response.status);
        throw createHttpError(502, 'Failed to fetch data from IGDB API');
    }
    return response.json();
}

function toGame(raw) {
    const releaseYear = typeof raw.first_release_date === 'number' &&
        Number.isFinite(raw.first_release_date)
        ? new Date(raw.first_release_date * 1000).getUTCFullYear()
        : null;

    return {
        igdbId: raw.id,
        title: raw.name,
        coverImageId: raw.cover?.image_id ?? null,
        releaseYear: Number.isNaN(releaseYear) ? null : releaseYear,
        platforms: Array.isArray(raw.platforms)
            ? raw.platforms.map(platform => platform.name)
            : [],
        summary: raw.summary || null,
        genres: Array.isArray(raw.genres)
            ? raw.genres.map(genre => genre.name)
            : []
    };
}

async function searchGames(text) {
    const searchText = (text ?? '').trim().slice(0, 100).replace(/["\\]/g, '');
    if (!searchText) {
        return [];
    }

    const query = `fields id, name, cover.image_id, first_release_date, platforms.name; search "${searchText}"; limit 20;`;
    return igdbRequest('games', query).then(games => games.map(toGame));
}

async function getGame(igdbId) {
    const id = Number(igdbId);
    if (!Number.isInteger(id) || id <= 0) {
        throw createHttpError(400, 'Invalid IGDB id');
    }

    const query = `fields id, name, cover.image_id, first_release_date, platforms.name, summary, genres.name; where id = ${id};`;
    const [game] = await igdbRequest('games', query);
    return game ? toGame(game) : null;
}

export { searchGames, getGame };