import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import "./Auth.css";

const Register = () => {
  const { register, updateUserProfile } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "", email: "", password: "", confirm: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm)
      return setError("Passwords do not match.");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters.");

    try {
      setError("");
      setLoading(true);
      const { user } = await register(form.email, form.password);
      await updateUserProfile(user, form.name);

      // Save user to MongoDB
      await API.post("/auth/register", {
        uid: user.uid,
        email: form.email,
        name: form.name
      });

      navigate("/");
    } catch (err) {
      if (err.code === "auth/email-already-in-use")
        setError("An account with this email already exists.");
      else if (err.code === "auth/invalid-email")
        setError("Please enter a valid email address.");
      else
        setError("Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">Mise <span>en Place</span></div>
        <h2>Create account</h2>
        <p className="auth-sub">Join thousands of home cooks sharing recipes</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Display name</label>
            <input name="name" type="text" className="form-input"
              placeholder="Your chef name" value={form.name}
              onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input name="email" type="email" className="form-input"
              placeholder="you@example.com" value={form.email}
              onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input name="password" type="password" className="form-input"
              placeholder="Min. 6 characters" value={form.password}
              onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm password</label>
            <input name="confirm" type="password" className="form-input"
              placeholder="Repeat password" value={form.confirm}
              onChange={handleChange} required />
          </div>
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;