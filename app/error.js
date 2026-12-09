'use client';

export default function Error({ error, reset }) {
  return (
    <main className="error-state">
      <h1>Something went wrong</h1>
      <p>{error?.message || 'The page could not be loaded.'}</p>
      <button type="button" onClick={() => reset()}>Try again</button>
    </main>
  );
}
