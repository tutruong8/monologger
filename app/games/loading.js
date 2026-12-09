export default function GamesLoading() {
  return (
    <main className="loading-state" aria-busy="true" aria-label="Loading games">
      <h1>My Games</h1>
      <div className="loading-grid" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => <div className="loading-card" key={item} />)}
      </div>
    </main>
  );
}
