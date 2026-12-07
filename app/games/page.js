import {auth} from '@/auth/auth-config';
import {getCurrentUser} from '@/lib/currentUser';
import AuthControls from '@/app/games/AuthControls';

export default async function GamesPage() {

  const session = await auth();

  if (!session) {
    return (
      <main>
        <AuthControls />
        <p>Please sign in to view your games.</p>
      </main>
    );
  }

  const user = await getCurrentUser();
  return (
    <main>
      <AuthControls />
      <h1>Welcome, {user.name || user.email} ({user.id})!</h1>
      <p>Here are your games:</p>
    </main>
  );
}