import Link from 'next/link';
import {auth} from '@/auth/auth-config.js';
import {list} from '@/controllers/gameEntriesController.js';
import {getCurrentUser} from '@/lib/currentUser.js';
import {getCoverUrl} from '@/lib/covers.js';

export default async function GamePage({ searchParams }) {
    const params = await searchParams;
    const status = params?.status?.trim() || '';

    const session = await auth();
    if (!session) {
        return (
          <main>
            <h1>My Games</h1>
            <p>Please sign in to view your games.</p>
          </main>
        );
      }

    let gameEntries;
    const user = await getCurrentUser();
    
    try {
        gameEntries = await list(user, status);
    } catch (error) { 
        if (error.status === 400) {
            return (
                <main>
                    <h1>Invalid status parameter</h1>
                    <p>
                        The status parameter must be one of: backlog, playing, completed, dropped.
                        {' '}<Link href="/games">View all games</Link>
                    </p>
                </main>
            );
        }
        throw error;
    }
    
    return (
        <main>
            <p>Welcome, {user.name || user.email}!</p>
            <h1>Game Entries</h1>
            <nav className="status-nav" aria-label="Filter by status">
                <ul>
                    <li><Link href="/games" aria-current={status === '' ? 'page' : undefined}>All</Link></li>
                    <li><Link href="/games?status=backlog" aria-current={status === 'backlog' ? 'page' : undefined}>Backlog</Link></li>
                    <li><Link href="/games?status=playing" aria-current={status === 'playing' ? 'page' : undefined}>Playing</Link></li>
                    <li><Link href="/games?status=completed" aria-current={status === 'completed' ? 'page' : undefined}>Completed</Link></li>
                    <li><Link href="/games?status=dropped" aria-current={status === 'dropped' ? 'page' : undefined}>Dropped</Link></li>
                </ul>
            </nav>
            {gameEntries.length === 0 ? (
                status ? (
                    <p>No games marked as {status}</p>
                ) : (
                    <p>Your backlog is empty. <Link href="/search">Search games</Link> to add one.</p>
                )
            ) : (
                <ul className="card-grid">
                    {gameEntries.map((entry) => (
                        <li key={entry.id}>
                            <Link className="game-card" href={`/games/${entry.id}`}>
                                <h2>{entry.title}</h2>
                                {entry.cover_image_id ? (
                                    <img src={getCoverUrl(entry.cover_image_id)} alt={`${entry.title} cover`} width="264" height="374" loading="lazy"/>
                                ) : (
                                    <img src="/placeholder.jpg" alt={`No cover available for ${entry.title}`} width="264" height="374" loading="lazy"/>
                                )}
                                {entry.release_year && <p>Released: {entry.release_year}</p>}
                                <p>Status: {entry.status}</p>
                                <p>Hours Played: {Number(entry.hours_played)}</p>
                                {entry.rating !== null && <p>Rating: {entry.rating}/10</p>}
                                {entry.notes && <p className="game-card-notes">Notes: {entry.notes}</p>}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
            <p>{gameEntries.length} game {gameEntries.length === 1 ? 'entry' : 'entries'} found.</p>
        </main>
    )}