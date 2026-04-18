import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const initial = currentUser?.displayName?.[0]?.toUpperCase()
    || currentUser?.email?.[0]?.toUpperCase()
    || "?";

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        Mise <span>en Place</span>
      </Link>

      <div className="navbar-right">
        {currentUser ? (
          <>
            <Link to="/my-recipes" className="nav-link" style={{ color: "#FDF8F3" }}>My Recipes</Link>
            <Link to="/add-recipe" className="nav-link add-link">+ Add Recipe</Link>
            <div className="nav-avatar">{initial}</div>
            <span className="nav-username">
              {currentUser.displayName || currentUser.email}
            </span>
            <button className="nav-btn-outline" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-btn-ghost">Log in</Link>
            <Link to="/register" className="nav-btn-filled">Sign up</Link>
                          
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;