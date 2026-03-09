const OMDB_API_KEY = "e4616886"; // Replace with your own key from https://www.omdbapi.com/apikey.aspx

function App() {
  const [query, setQuery] = React.useState("");
  const [language, setLanguage] = React.useState("all");
  const [movies, setMovies] = React.useState([]);
  const [status, setStatus] = React.useState({ loading: false, message: "" });

  const searchMovies = async (event) => {
    event?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setStatus({ loading: false, message: "Please enter a movie name to search." });
      setMovies([]);
      return;
    }
    setStatus({ loading: true, message: "" });
    setMovies([]);

    try {
      const searchUrl = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(
        trimmed
      )}&type=movie`;
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();
      if (searchData.Response === "False") {
        setStatus({ loading: false, message: searchData.Error || "No results found." });
        return;
      }
      const details = await Promise.all(
        (searchData.Search || [])
          .slice(0, 12)
          .map((item) =>
            fetch(
              `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${item.imdbID}&plot=full`
            ).then((res) => res.json())
          )
      );

      const filtered = details.filter((detail) => {
        if (detail.Response !== "True") return false;
        if (language === "all") return true;
        return detail.Language?.toLowerCase().includes(language);
      });

      if (!filtered.length) {
        setStatus({ loading: false, message: "No movies found for the selected language." });
        return;
      }

      setMovies(filtered);
      setStatus({ loading: false, message: "" });
    } catch (error) {
      setStatus({
        loading: false,
        message: "Something went wrong while fetching movie data. Please try again.",
      });
      console.error(error);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Movie Research App</h1>
        <p>
          Search Telugu or English movies and explore details like genre, director, rating, and
          plot. Click the trailer button to watch it on YouTube.
        </p>
      </header>

      <section className="searchSection">
        <form className="searchForm" onSubmit={searchMovies}>
          <div className="inputs">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies (e.g., Baahubali, Inception)"
              aria-label="Movie name"
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Select movie language"
            >
              <option value="all">Language - All</option>
              <option value="english">English</option>
              <option value="telugu">Telugu</option>
            </select>
          </div>

          <button type="submit">Search</button>
        </form>
      </section>

      <section className="results">
        {status.loading && <div className="loader">Loading movies…</div>}
        {!!status.message && <div className={`message ${status.loading ? "info" : "error"}`}>{status.message}</div>}

        {!status.loading && movies.length > 0 && (
          <div className="grid">
            {movies.map((movie) => (
              <MovieCard key={movie.imdbID} movie={movie} />
            ))}
          </div>
        )}
      </section>

      <footer>
        Built with HTML, CSS, and React (frontend only). Replace <code>OMDB_API_KEY</code> in{' '}
        <code>script.js</code> with your own key for reliable results.
      </footer>
    </div>
  );
}

function MovieCard({ movie }) {
  const trailerUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    movie.Title + " trailer"
  )}`;
  const poster = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/350x520?text=No+Poster";

  return (
    <article className="movieCard">
      <img src={poster} alt={`${movie.Title} poster`} loading="lazy" />
      <div className="movieInfo">
        <h3>{movie.Title}</h3>
        <div className="meta">
          <span>{movie.Year}</span>
          <span>{movie.Language}</span>
          <span>
            ⭐ {movie.imdbRating === "N/A" ? "—" : movie.imdbRating}
          </span>
        </div>
        <p className="genre">{movie.Genre}</p>
        <p className="plot">{movie.Plot}</p>
        <p className="director">
          <strong>Director:</strong> {movie.Director}
        </p>
        <a className="btn trailer" href={trailerUrl} target="_blank" rel="noreferrer">
          Watch Trailer
        </a>
      </div>
    </article>
  );
}
ReactDOM.createRoot(document.getElementById("root")).render(<App />);
