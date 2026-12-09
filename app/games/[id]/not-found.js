import Link from 'next/link';

export default function GameNotFound() {
    return (
        <main>
            <h1>Game Not Found</h1>
            <p>The game isn&apos;t in your collection...</p>
            <Link href="/games">Back to My Games</Link>
        </main>
    );
}