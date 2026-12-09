import {searchGames} from "@/lib/igdb";
import {errorHandler} from "@/lib/httpError";

export async function GET(request) {
    try {
        const url = new URL(request.url);
        const query = url.searchParams.get('query');
        if (!query) {
            return new Response(JSON.stringify({ error: 'Missing query parameter' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }
        const games = await searchGames(query);
        return new Response(JSON.stringify(games), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (error) {
        return errorHandler(error);
    }
}