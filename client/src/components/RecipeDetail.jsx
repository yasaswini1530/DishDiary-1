import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import "./RecipeDetail.css";

const RecipeDetail = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [following, setFollowing] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [avgRating, setAvgRating] = useState("—");
  const [ratingCount, setRatingCount] = useState(0);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const { data } = await API.get(`/recipes/${id}`);
        setRecipe(data);
        setLikeCount(data.likes?.length || 0);
        setLiked(data.likes?.includes(currentUser?.uid));
        setSaved(data.saves?.includes(currentUser?.uid));
        const existing = data.ratings?.find(r => r.uid === currentUser?.uid);
        if (existing) setUserRating(existing.value);
        if (data.ratings?.length) {
          const avg = data.ratings.reduce((s, r) => s + r.value, 0) / data.ratings.length;
          setAvgRating(avg.toFixed(1));
          setRatingCount(data.ratings.length);
        }
      } catch (err) {
        console.error("Failed to fetch recipe:", err);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchRecipe();
  }, [id]);

  const isOwner = currentUser?.uid === recipe?.postedBy?.uid;

  const handleLike = async () => {
    try {
      const { data } = await API.post(`/recipes/${id}/like`);
      setLiked(data.liked);
      setLikeCount(data.count);
    } catch (err) { console.error(err); }
  };

  const handleSave = async () => {
    try {
      const { data } = await API.post(`/recipes/${id}/save`);
      setSaved(data.saved);
    } catch (err) { console.error(err); }
  };

  const handleRate = async (value) => {
    try {
      setUserRating(value);
      const { data } = await API.post(`/recipes/${id}/rate`, { value });
      setAvgRating(data.avg);
      setRatingCount(data.count);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this recipe permanently?")) return;
    try {
      await API.delete(`/recipes/${id}`);
      navigate("/my-recipes");
    } catch (err) {
      alert("Failed to delete. Please try again.");
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    alert("Link copied to clipboard!");
  };

  if (loading) return <div className="loading-state">Loading recipe...</div>;
  if (!recipe) return null;

  const displayRating = hoverRating || userRating;
  const steps = recipe.steps
    ? recipe.steps.split("\n").filter(Boolean)
    : [];

  return (
    <div className="detail-page">
      <div className="detail-wrap">

        {/* Hero image */}
        <div className="detail-hero" style={{
          background: recipe.image ? "none" : "#f5e6d3",
          backgroundImage: recipe.image ? `url(${recipe.image})` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}>
          {!recipe.image && <span className="detail-emoji">🍽️</span>}
          <div className="hero-actions">
            <button className={`icon-btn ${liked ? "liked" : ""}`}
              onClick={handleLike}>{liked ? "♥" : "♡"}</button>
            <button className={`icon-btn ${saved ? "saved" : ""}`}
              onClick={handleSave}>🔖</button>
            <button className="icon-btn" onClick={handleShare}>↗</button>
          </div>
        </div>

        {/* Owner controls */}
        {isOwner && (
          <div className="owner-controls">
            <Link to={`/edit-recipe/${id}`} className="owner-edit-btn">✏️ Edit Recipe</Link>
            <button className="owner-delete-btn" onClick={handleDelete}>🗑 Delete Recipe</button>
          </div>
        )}

        <h1 className="detail-title">{recipe.title}</h1>

        <div className="detail-byline">
          <div className="mini-avatar lg" style={{ background: "#C4522A" }}>
            {recipe.postedBy?.displayName?.[0]?.toUpperCase() || "?"}
          </div>
          <span className="author-name">{recipe.postedBy?.displayName}</span>
          {!isOwner && (
            <button
              className={`follow-btn ${following ? "following" : ""}`}
              onClick={() => setFollowing(p => !p)}
            >
              {following ? "✓ Following" : "+ Follow"}
            </button>
          )}
          <span className="post-date">
            Posted {new Date(recipe.createdAt).toLocaleDateString("en-US", {
              year: "numeric", month: "short", day: "numeric"
            })}
          </span>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {[
            { icon: "⏱", val: recipe.time || "—", label: "Time" },
            { icon: "📊", val: recipe.complexity, label: "Complexity", cls: recipe.complexity?.toLowerCase() },
            { icon: "🔥", val: recipe.calories ? `${recipe.calories} kcal` : "—", label: "Calories" },
            { icon: "💪", val: recipe.protein ? `${recipe.protein}g` : "—", label: "Protein" },
            { icon: "⭐", val: avgRating, label: "Avg Rating" }
          ].map(({ icon, val, label, cls }) => (
            <div className="stat-card" key={label}>
              <div className="stat-icon">{icon}</div>
              <div className={`stat-val ${cls || ""}`}>{val}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Ingredients */}
        <h2 className="section-title">Ingredients</h2>
        <div className="ingredients-grid">
          {recipe.ingredients?.map((ing, i) => (
            <div className="ingredient-chip" key={i}>
              <div className="ingredient-dot" />
              {ing}
            </div>
          ))}
        </div>

        {/* Steps */}
        <h2 className="section-title">Method</h2>
        <div className="steps-list">
          {steps.map((step, i) => (
            <div className="step-item" key={i}>
              <div className="step-num">{i + 1}</div>
              <p className="step-text">{step.replace(/^step\s*\d+:\s*/i, "")}</p>
            </div>
          ))}
        </div>

        {/* Fun fact */}
        {recipe.funFact && (
          <div className="fun-fact-box">
            <span className="fun-fact-icon">💡</span>
            <p className="fun-fact-text">
              <strong>Fun fact: </strong>{recipe.funFact}
            </p>
          </div>
        )}

        {/* Rating */}
        <h2 className="section-title">Rate this recipe</h2>
        <div className="rating-row">
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n}
              className={`star ${displayRating >= n ? "lit" : ""}`}
              onClick={() => handleRate(n)}
              onMouseEnter={() => setHoverRating(n)}
              onMouseLeave={() => setHoverRating(0)}>
              ★
            </span>
          ))}
          <span className="rating-label">
            {userRating
              ? `You rated ${userRating}/5 · avg ${avgRating} (${ratingCount})`
              : `${avgRating} avg · ${ratingCount} ratings`}
          </span>
        </div>

        {/* Action bar */}
        <div className="action-bar">
          <button className={`action-btn ${liked ? "liked" : ""}`} onClick={handleLike}>
            {liked ? "♥" : "♡"} Like {likeCount}
          </button>
          <button className={`action-btn ${saved ? "saved" : ""}`} onClick={handleSave}>
            🔖 {saved ? "Saved" : "Save"}
          </button>
          <button className="action-btn" onClick={handleShare}>↗ Share</button>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetail;