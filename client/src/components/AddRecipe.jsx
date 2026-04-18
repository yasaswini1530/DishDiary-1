import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./AddRecipe.css";

const COMPLEXITY_OPTIONS = ["Easy", "Medium", "Hard"];

const AddRecipe = () => {
  const navigate = useNavigate();
  const fileRef = useRef();

  const [form, setForm] = useState({
    title: "", ingredients: "", steps: "",
    time: "", calories: "", protein: "",
    complexity: "", funFact: ""
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      let imageData = "";
      if (imageFile) {
        imageData = await compressAndConvert(imageFile);
      }
      await API.post("/recipes", {
        title: form.title,
        image: imageData,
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
      navigate("/my-recipes");
    } catch (err) {
      console.error("Post recipe error:", err);
      setError("Failed to post recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-page">
      <div className="add-wrap">
        <div className="add-header">
          <h2>Share a Recipe</h2>
          <p>Fill in the details — the more you add, the better it helps others.</p>
        </div>

        {error && <div className="add-error">{error}</div>}

        <form className="add-form" onSubmit={handleSubmit}>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">1</div>
              <div>
                <div className="slot-title">Recipe name & photo</div>
                <div className="slot-sub">Give your dish a memorable name</div>
              </div>
            </div>
            <input name="title" type="text" className="form-input"
              placeholder="e.g. Grandma's Chicken Curry"
              value={form.title} onChange={handleChange}
              style={{ marginBottom: "10px" }} required />
            <input type="file" accept="image/*"
              ref={fileRef} style={{ display: "none" }}
              onChange={handleImageChange} />
            <div
              className="photo-drop"
              onClick={() => fileRef.current.click()}
              style={imagePreview ? {
                backgroundImage: `url(${imagePreview})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                height: "180px",
                border: "none"
              } : {}}
            >
              {!imagePreview && "📷 Click to upload a photo"}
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
              <div>
                <div className="slot-title">Ingredients</div>
                <div className="slot-sub">One ingredient per line</div>
              </div>
            </div>
            <textarea name="ingredients" className="form-input"
              placeholder={"400g spaghetti\n6 cloves garlic\n80ml olive oil"}
              value={form.ingredients} onChange={handleChange} rows={5} required />
          </div>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">3</div>
              <div>
                <div className="slot-title">Steps</div>
                <div className="slot-sub">Walk readers through the full method</div>
              </div>
            </div>
            <textarea name="steps" className="form-input"
              placeholder={"Step 1: Boil the pasta...\nStep 2: Sauté garlic..."}
              value={form.steps} onChange={handleChange} rows={6} required />
          </div>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">4</div>
              <div>
                <div className="slot-title">Time, calories & protein</div>
                <div className="slot-sub">Helps people plan their meals</div>
              </div>
            </div>
            <div className="three-col">
              <div className="form-group">
                <label className="form-label">Cook time</label>
                <input name="time" type="text" className="form-input"
                  placeholder="e.g. 30 min" value={form.time} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Calories (kcal)</label>
                <input name="calories" type="number" className="form-input"
                  placeholder="e.g. 380" value={form.calories} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Protein (g)</label>
                <input name="protein" type="number" className="form-input"
                  placeholder="e.g. 14" value={form.protein} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="slot-card">
            <div className="slot-header">
              <div className="slot-num">5</div>
              <div>
                <div className="slot-title">Complexity</div>
                <div className="slot-sub">How hard is this to make?</div>
              </div>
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
              <div>
                <div className="slot-title">Fun fact</div>
                <div className="slot-sub">Optional — a story, origin, or tip</div>
              </div>
            </div>
            <textarea name="funFact" className="form-input"
              placeholder="e.g. This dish dates back to 18th century Naples..."
              value={form.funFact} onChange={handleChange} rows={3} />
          </div>

          <button type="submit" className="post-btn" disabled={loading}>
            {loading ? "Posting..." : "Post Recipe"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddRecipe;