import AuthControls from '@/app/games/AuthControls.js';
import {searchGames} from '@/lib/igdb.js';
import {auth} from '@/auth/auth-config.js';
import {getCoverUrl} from '@/lib/covers.js';
import AddButton from './AddButton';

export default async function SearchPage({ searchParams }) {
    const params = await searchParams;
    const query = params?.query?.trim() || '';
    const session = await auth();
    let results = [];
    let searchFailed = false;
    try {
        if (query) {
            results = await searchGames(query);
        }
    } catch (searchFailedError) {
        searchFailed = true;
        console.error('Search is unavailable. Please try again later.', searchFailedError);
    }

    return (
        <main>
            <h1>Search Games</h1>
            <AuthControls />
            <form method="GET" action="/search">
                <input type="text" id="query" name="query" defaultValue={query} placeholder="Search for games..." />
                <label htmlFor="query" className="sr-only">Search for games</label>
                <button type="submit">Search</button>
            </form>
            {searchFailed && <p>Search is currently unavailable. Please try again later.</p>}
            {query ? (
                <div>
                    <h2>Results for "{query}"</h2>
                    {!searchFailed && results.length === 0 ? (
                        <p>No games found</p>
                    ) : (
                    <ul>
                         {results.map((game) => (
                        <li key={game.igdbId}>
                            <h3>{game.title}</h3>
                            {game.coverImageId ? (
                                <img src={getCoverUrl(game.coverImageId)} alt={`${game.title} cover`} width="264" height="374" loading="lazy"/>
                            ) : (
                                <p>No cover image available</p> //I will add a default cover image later
                            )}
                            {game.releaseYear && (
                                <p>Released: {game.releaseYear}</p>
                            )}
                            <p>{game.platforms.join(', ')}</p>
                            {session && <AddButton igdbId={game.igdbId} />}
                        </li>
                    ))}
                    </ul>
                    )}
                </div>
            ) : (
                <p>Enter a search query to find games.</p>
            )}
        </main>
    );
}

