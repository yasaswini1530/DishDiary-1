import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import "./MyRecipes.css";

const MyRecipes = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchMyRecipes();
  }, []);

  const fetchMyRecipes = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/recipes");
      const mine = data.filter(r => r.postedBy?.uid === currentUser?.uid);
      setRecipes(mine);
    } catch (err) {
      console.error("Failed to fetch recipes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this recipe?")) return;
    try {
      setDeleting(id);
      await API.delete(`/recipes/${id}`);
      setRecipes(prev => prev.filter(r => r._id !== id));
    } catch (err) {
      alert("Failed to delete recipe. Please try again.");
    } finally {
      setDeleting(null);
    }
  };

  const getAvgRating = (ratings) => {
    if (!ratings?.length) return "—";
    return (ratings.reduce((s, r) => s + r.value, 0) / ratings.length).toFixed(1);
  };

  return (
    <div className="myrecipes-page">
      <div className="myrecipes-wrap">
        <div className="myrecipes-header">
          <div>
            <h2>My Recipes</h2>
            <p>{recipes.length} recipe{recipes.length !== 1 ? "s" : ""} posted</p>
          </div>
          <Link to="/add-recipe" className="add-new-btn">+ Add New Recipe</Link>
        </div>

        {loading ? (
          <div className="loading-state">Loading your recipes...</div>
        ) : recipes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🍽️</div>
            <h3>No recipes yet</h3>
            <p>Share your first recipe with the community!</p>
            <Link to="/add-recipe" className="add-new-btn">+ Add Recipe</Link>
          </div>
        ) : (
          <div className="myrecipes-list">
            {recipes.map((r) => (
              <div className="myrecipe-row" key={r._id}>
                <div
                  className="myrecipe-img"
                  style={{
                    backgroundImage: r.image ? `url(${r.image})` : "none",
                    background: r.image ? "none" : "#f5e6d3"
                  }}
                >
                  {!r.image && <span>🍽️</span>}
                </div>

                <div className="myrecipe-info">
                  <div className="myrecipe-title">{r.title}</div>
                  <div className="myrecipe-meta">
                    {r.time && <span>⏱ {r.time}</span>}
                    <span className={`complexity-badge ${r.complexity?.toLowerCase()}`}>
                      {r.complexity}
                    </span>
                    <span>⭐ {getAvgRating(r.ratings)} ({r.ratings?.length || 0})</span>
                    <span>♥ {r.likes?.length || 0} likes</span>
                  </div>
                  <div className="myrecipe-date">
                    Posted {new Date(r.createdAt).toLocaleDateString("en-US", {
                      year: "numeric", month: "short", day: "numeric"
                    })}
                  </div>
                </div>

                <div className="myrecipe-actions">
                  <Link to={`/recipe/${r._id}`} className="action-view">View</Link>
                  <Link to={`/edit-recipe/${r._id}`} className="action-edit">✏️ Edit</Link>
                  <button
                    className="action-delete"
                    onClick={() => handleDelete(r._id)}
                    disabled={deleting === r._id}
                  >
                    {deleting === r._id ? "Deleting..." : "🗑 Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRecipes;