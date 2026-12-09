//based on next-ssr example in CSC372 class
import { auth, signIn, signOut } from '@/auth/auth-config';

export default async function AuthControls() {
  const session = await auth();

  if (session?.user) {
    return (
      <div className="auth-controls">
        <span>Signed in as {session.user.name || session.user.email}</span>
        <form
          action={async () => {
            'use server';
            await signOut({ redirectTo: '/games' });
          }}
        >
          <button type="submit">Sign out</button>
        </form>
      </div>
    );
  }

  return (
    <div className="auth-controls">
      <span>Sign in to add or delete games.</span>
      <form
        action={async () => {
          'use server';
          await signIn('github', { redirectTo: '/games' });
        }}
      >
        <button type="submit">Sign in with GitHub</button>
      </form>
    </div>
  );
}