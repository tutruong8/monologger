import { list, add } from '@/controllers/gameEntriesController';
import { getCurrentUser } from '@/lib/currentUser';
import { createHttpError, errorHandler } from '@/lib/httpError';

export async function GET(request) {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    try {
        const user = await getCurrentUser();
        const gameEntries = await list(user, status);
        return new Response(JSON.stringify(gameEntries), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (error) {
        return errorHandler(error);
    }
}

export async function POST(request) {
    try {
        const user = await getCurrentUser();
        let body;
        try {
            body = await request.json();
        } catch (error) {
            throw createHttpError(400, 'Invalid JSON in request body');
        }
        const newGameEntry = await add(user, body);
        return new Response(JSON.stringify(newGameEntry), { status: 201, headers: { 'Content-Type': 'application/json' } });
    } catch (error) {
        return errorHandler(error);
    }
}