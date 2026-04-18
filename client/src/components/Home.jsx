import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import "./Home.css";

const FILTERS = ["All", "Easy", "Medium", "Hard", "Under 30 min"];

const Home = () => {
  const { currentUser } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  // Load all recipes on mount
  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/recipes");
      setRecipes(data);
    } catch (err) {
      console.error("Failed to fetch recipes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!search.trim()) return fetchRecipes();
    try {
      setSearching(true);
      // Detect if searching by ingredients (comma separated) or keyword
      const isIngredientSearch = search.includes(",");
      const query = isIngredientSearch
        ? `/recipes/search?ingredients=${encodeURIComponent(search)}`
        : `/recipes/search?q=${encodeURIComponent(search)}`;
      const { data } = await API.get(query);
      setRecipes(data);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setSearching(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const filtered = recipes.filter((r) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Easy") return r.complexity === "Easy";
    if (activeFilter === "Medium") return r.complexity === "Medium";
    if (activeFilter === "Hard") return r.complexity === "Hard";
    if (activeFilter === "Under 30 min") return parseInt(r.time) <= 30;
    return true;
  });

  const getInitial = (name) => name?.[0]?.toUpperCase() || "?";
  const getAvgRating = (ratings) => {
    if (!ratings?.length) return "—";
    const avg = ratings.reduce((s, r) => s + r.value, 0) / ratings.length;
    return avg.toFixed(1);
  };

  return (
    <div className="home">
      <div className="home-hero">
        <h1>Cook something <em>beautiful</em> today</h1>
        <p>Search by dish name or ingredients you have (separate with commas)</p>
        <div className="search-bar">
          <input
            type="text"
            placeholder="e.g. pasta  or  tomato, onion, eggs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button onClick={handleSearch} disabled={searching}>
            {searching ? "..." : "Search"}
          </button>
          {search && (
            <button className="clear-btn" onClick={() => { setSearch(""); fetchRecipes(); }}>
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="filter-row">
        <span className="filter-label">Filter:</span>
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`pill ${activeFilter === f ? "active" : ""}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-state">Loading recipes...</div>
      ) : (
        <div className="recipe-grid">
          {filtered.length === 0 && (
            <p className="no-results">
              No recipes found. Try a different search or be the first to add one!
            </p>
          )}
          {filtered.map((r) => (
            <Link to={`/recipe/${r._id}`} key={r._id} className="recipe-card">
              <div className="card-img" style={{
                background: r.image ? "none" : "#f5e6d3",
                backgroundImage: r.image ? `url(${r.image})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center"
              }}>
                {!r.image && <span className="card-emoji">🍽️</span>}
                <span className={`complexity-badge ${r.complexity?.toLowerCase()}`}>
                  {r.complexity}
                </span>
              </div>
              <div className="card-body">
                <div className="card-title">{r.title}</div>
                <div className="card-meta">
                  {r.time && <span>⏱ {r.time}</span>}
                  {r.calories > 0 && <span>🔥 {r.calories} kcal</span>}
                  {r.protein > 0 && <span>💪 {r.protein}g</span>}
                </div>
                <div className="card-footer">
                  <div className="card-author">
                    <div className="mini-avatar" style={{ background: "#C4522A" }}>
                      {getInitial(r.postedBy?.displayName)}
                    </div>
                    <span className="author-name">{r.postedBy?.displayName}</span>
                  </div>
                  <div className="card-rating">
                    ★ {getAvgRating(r.ratings)}
                    <span className="rating-count">({r.ratings?.length || 0})</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;