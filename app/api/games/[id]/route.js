import { getOne, update, remove } from '@/controllers/gameEntriesController';
import { getCurrentUser } from '@/lib/currentUser';
import { createHttpError, errorHandler } from '@/lib/httpError';

export async function GET(request, { params }) {
    try {
        const user = await getCurrentUser();
        const { id } = await params;
        const gameEntry = await getOne(user, id);
        return new Response(JSON.stringify(gameEntry), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (error) {
        return errorHandler(error);
    }
}

export async function PUT(request, { params }) {
    try {
        const user = await getCurrentUser();
        const {id} = await params;
        let body;
        try {
            body = await request.json();
        } catch (error) {
            throw createHttpError(400, 'Invalid JSON in request body');
        }
        const updatedGameEntry = await update(user, id, body);
        return new Response(JSON.stringify(updatedGameEntry), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (error) {
        return errorHandler(error);
    }
}

export async function DELETE(request, { params }) {
    try {
        const user = await getCurrentUser();
        const {id} = await params;
        await remove(user, id);
        return new Response(null, { status: 204 });
    } catch (error) {
        return errorHandler(error);
    }
}