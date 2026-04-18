import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import "./AddRecipe.css";

const COMPLEXITY_OPTIONS = ["Easy", "Medium", "Hard"];

const EditRecipe = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const fileRef = useRef();

  const [form, setForm] = useState({
    title: "", ingredients: "", steps: "",
    time: "", calories: "", protein: "",
    complexity: "", funFact: ""
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const { data } = await API.get(`/recipes/${id}`);
        // Guard: only owner can edit
        if (data.postedBy?.uid !== currentUser?.uid) {
          navigate("/");
          return;
        }
        setForm({
          title: data.title || "",
          ingredients: Array.isArray(data.ingredients)
            ? data.ingredients.join("\n")
            : data.ingredients || "",
          steps: data.steps || "",
          time: data.time || "",
          calories: data.calories || "",
          protein: data.protein || "",
          complexity: data.complexity || "",
          funFact: data.funFact || ""
        });
        if (data.image) setImagePreview(data.image);
      } catch (err) {
        console.error("Failed to fetch recipe:", err);
        navigate("/");
      } finally {
        setFetching(false);
      }
    };
    fetchRecipe();
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleComplexity = (val) =>
    setForm({ ...form, complexity: val });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

const compressAndConvert = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const scale = Math.min(1, MAX_WIDTH / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.ingredients || !form.steps || !form.complexity)
      return setError("Please fill in name, ingredients, steps and complexity.");

    try {
      setError("");
      setLoading(true);

      // NEW
      let imageData = "imagePreview";
      if (imageFile) {
        imageData = await compressAndConvert(imageFile);
      }

      await API.put(`/recipes/${id}`, {
        title: form.title,
        image: imageData || "",
        ingredients: form.ingredients
          .split("\n")
          .map(i => i.trim())
          .filter(Boolean),
        steps: form.steps,
        time: form.time,
        complexity: form.complexity,
        calories: Number(form.calories) || 0,
        protein: Number(form.protein) || 0,
        funFact: form.funFact
      });

      navigate(`/recipe/${id}`);
    } catch (err) {
      setError("Failed to update recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loading-state">Loading recipe...</div>;

  return (
    <div className="add-page">
      <div className="add-wrap">
        <div className="add-header">
          <h2>Edit Recipe</h2>
          <p>Update your recipe details below.</p>
        </div>

        {error && <div className="add-error">{error}</div>}

        <form className="add-form" onSubmit={handleSubmit}>
          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">1</div>
              <div>
                <div className="slot-title">Recipe name & photo</div>
              </div>
            </div>
            <input name="title" type="text" className="form-input"
              placeholder="Recipe name" value={form.title}
              onChange={handleChange} style={{ marginBottom: "10px" }} required />
            <input type="file" accept="image/*" ref={fileRef}
              style={{ display: "none" }} onChange={handleImageChange} />
            <div className="photo-drop" onClick={() => fileRef.current.click()}
              style={imagePreview ? {
                backgroundImage: `url(${imagePreview})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                height: "180px", border: "none"
              } : {}}>
              {!imagePreview && "📷 Click to change photo"}
            </div>
            {imagePreview && (
              <button type="button" className="remove-img-btn"
                onClick={() => { setImageFile(null); setImagePreview(null); }}>
                ✕ Remove photo
              </button>
            )}
          </div>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">2</div>
              <div><div className="slot-title">Ingredients</div></div>
            </div>
            <textarea name="ingredients" className="form-input"
              value={form.ingredients} onChange={handleChange} rows={5} required />
          </div>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">3</div>
              <div><div className="slot-title">Steps</div></div>
            </div>
            <textarea name="steps" className="form-input"
              value={form.steps} onChange={handleChange} rows={6} required />
          </div>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">4</div>
              <div><div className="slot-title">Time, calories & protein</div></div>
            </div>
            <div className="three-col">
              <div className="form-group">
                <label className="form-label">Cook time</label>
                <input name="time" type="text" className="form-input"
                  value={form.time} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Calories</label>
                <input name="calories" type="number" className="form-input"
                  value={form.calories} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Protein (g)</label>
                <input name="protein" type="number" className="form-input"
                  value={form.protein} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">5</div>
              <div><div className="slot-title">Complexity</div></div>
            </div>
            <div className="complexity-pills">
              {COMPLEXITY_OPTIONS.map((opt) => (
                <button type="button" key={opt}
                  className={`cpill ${form.complexity === opt ? `sel-${opt.toLowerCase()}` : ""}`}
                  onClick={() => handleComplexity(opt)}>
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">6</div>
              <div><div className="slot-title">Fun fact</div></div>
            </div>
            <textarea name="funFact" className="form-input"
              value={form.funFact} onChange={handleChange} rows={3} />
          </div>

          <button type="submit" className="post-btn" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditRecipe;