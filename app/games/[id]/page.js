import Link from 'next/link';
import {notFound} from 'next/navigation';
import {auth} from '@/auth/auth-config.js';
import {getCurrentUser} from '@/lib/currentUser.js';
import {getOne} from '@/controllers/gameEntriesController.js';
import {getGame} from '@/lib/igdb.js';
import {getCoverUrl} from '@/lib/covers.js';
import AuthControls from '@/app/games/AuthControls.js';
import EntryForm from './EntryForm.js';
import DeleteButton from './DeleteButton.js';

export default async function GameDetailPage({ params }) {
    const { id } = await params;
    const session = await auth();
    if (!session) {
        return (
            <main>
                <h1>Game Details</h1>
                <AuthControls />
                <p>Please sign in to view game details.</p>
            </main>
        );
    }

    const user = await getCurrentUser();
    let missing = false;

    let gameEntry;
    try {
        gameEntry = await getOne(user, id);
    } catch (error) {
        if (error.status === 404 || error.status === 400) {
            missing = true;
        } else {
            throw error;
        }
        if (missing) {
            notFound();
        }
    }
    
    let igdbDetails;
    try {
        igdbDetails = await getGame(gameEntry.igdb_id);
    } catch (error) {
        console.error('Failed to fetch game details from IGDB', error);
    }

    return (
        <main>
            <AuthControls />
            <Link href="/games">Back to My Games</Link>
            <article>
                <h1>{gameEntry.title}</h1>
                {gameEntry.cover_image_id ? (
                    <img src={getCoverUrl(gameEntry.cover_image_id)} alt={`${gameEntry.title} cover`} width="264" height="374"/>
                ) : (
                    <p>No cover image available</p> //I will add a default cover image later
                )}
                {gameEntry.release_year && (
                    <p>Release year: {gameEntry.release_year}</p>
                )}
                {igdbDetails ? (
                    <>
                        {igdbDetails.summary && <p>{igdbDetails.summary}</p>}
                        {igdbDetails.genres && igdbDetails.genres.length > 0 && <p>Genres: {igdbDetails.genres.join(', ')}</p>}
                        {igdbDetails.platforms && igdbDetails.platforms.length > 0 && <p>Platforms: {igdbDetails.platforms.join(', ')}</p>}
                    </>
                ) : (
                    <p>Game details are unavailable.</p>
                )}
            </article>
            <section>
                <h2>Your entry</h2>
                <p>Status: {gameEntry.status}</p>
                <p>Hours played: {Number(gameEntry.hours_played)}</p>
                {gameEntry.rating && <p>Rating: {gameEntry.rating}</p>}
                {gameEntry.notes && <p>Notes: {gameEntry.notes}</p>}
                <EntryForm id={gameEntry.id} initialStatus={gameEntry.status} initialHours={Number(gameEntry.hours_played)} initialRating={gameEntry.rating} initialNotes={gameEntry.notes} />
                <DeleteButton id={gameEntry.id} />
            </section>
        </main>
    )
}