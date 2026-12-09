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
            <form className="search-form" method="GET" action="/search">
                <input type="text" id="query" name="query" defaultValue={query} placeholder="Search for games..." />
                <label htmlFor="query" className="sr-only">Search for games</label>
                <button type="submit">Search</button>
            </form>
            {searchFailed && <p>Search is currently unavailable. Please try again later.</p>}
            {query && !searchFailed ? (
                <div>
                    <h2>Results for &quot;{query}&quot;</h2>
                    {results.length === 0 ? (
                        <p>No games found</p>
                    ) : (
                    <ul className="card-grid">
                         {results.map((game) => (
                        <li key={game.igdbId}>
                            <h3>{game.title}</h3>
                            {game.coverImageId ? (
                                <img src={getCoverUrl(game.coverImageId)} alt={`${game.title} cover`} width="264" height="374" loading="lazy"/>
                            ) : (
                                <img src="/placeholder.jpg" alt={`No cover available for ${game.title}`} width="264" height="374" loading="lazy"/>
                            )}
                            {game.releaseYear && (
                                <p>Released: {game.releaseYear}</p>
                            )}
                            <p>{game.platforms.join(', ')}</p>
                            {session && <AddButton igdbId={game.igdbId} title={game.title} />}
                        </li>
                    ))}
                    </ul>
                    )}
                </div>
            ) : !query ? (
                <p>Enter a search query to find games.</p>
            ) : null}
        </main>
    );
}

