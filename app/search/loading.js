export default function SearchLoading() {
  return (
    <main className="loading-state" aria-busy="true" aria-label="Loading search results">
      <h1>Search Games</h1>
      <div className="loading-grid" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => <div className="loading-card" key={item} />)}
      </div>
    </main>
  );
}
