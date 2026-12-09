import { Link } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <h2 className="logo">
        Snabb<span>.</span>
      </h2>

      <div className="nav-links">
        <Link
          to="/"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
        >
          Home
        </Link>
        <Link to="/login">Login</Link>
        <Link to="/my-rides">My Rides</Link>
      </div>
    </nav>
  );
}

export default Navbar;