import Link from 'next/link';
import {auth} from '@/auth/auth-config.js';
import {getCurrentUser} from '@/lib/currentUser.js';
import {getGameEntryStats} from '@/model/gameEntriesModel.js';

export default async function Home() {
  const session = await auth();

  if (!session?.user) {
    return (
      <main>
        <section className="hero">
          <p className="eyebrow">Your single game journal</p>
          <h1>Keep the games you love memorable.</h1>
          <p>
            Your backlog is never ending, but the memories you made with the games you did play are ones that should be remembered internally. Now, you can use monologger to keep track of that backlog, save your thoughts, and remember the games you loved. Sign in to get started!
          </p>
          <Link className="button-link" href="/search">Explore games</Link>
        </section>
      </main>
    );
  }

  const user = await getCurrentUser();
  const rows = await getGameEntryStats(user.id);
  const totalEntries = rows.reduce((total, row) => total + Number(row.count), 0);
  const totalHours = rows.reduce((total, row) => total + Number(row.hours || 0), 0);

  return (
    <main>
      <section className="stats-section">
        <p className="eyebrow">Welcome back</p>
        <h1>{user.name || user.email}</h1>
        <dl className="stats-grid">
          <div><dt>Games</dt><dd>{totalEntries}</dd></div>
          <div><dt>Hours played</dt><dd>{totalHours}</dd></div>
        </dl>
        <div className="stats-grid status-stats">
          {['backlog', 'playing', 'completed', 'dropped'].map((status) => {
            const row = rows.find((item) => item.status === status);
            return (
              <div key={status}>
                <dt>{status}</dt>
                <dd>{row ? Number(row.count) : 0}</dd>
              </div>
            );
          })}
        </div>
        <Link className="button-link" href="/games">View my games</Link>
      </section>
    </main>
  );
}
