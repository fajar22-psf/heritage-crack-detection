import React, { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <>
      <style>{`
        nav {
          background: #007BFF;
          padding: 0.75rem 1.5rem;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: nowrap;
          position: relative;
        }

        .brand {
          font-weight: 700;
          font-size: 1.25rem;
          color: white;
          user-select: none;
        }

        .links {
          display: flex;
          gap: 1.25rem;
          align-items: center;
        }

        .link, .btn-logout {
          color: white;
          text-decoration: none;
          font-weight: 500;
          padding: 6px 12px;
          border-radius: 4px;
          transition: background-color 0.25s ease;
          cursor: pointer;
          border: none;
          background: none;
          font-size: 1rem;
        }

        .link:hover, .btn-logout:hover,
        .link:focus, .btn-logout:focus {
          background: rgba(255, 255, 255, 0.2);
          outline: none;
        }

        .active {
          background: rgba(255, 255, 255, 0.3);
          font-weight: 700;
        }

        /* Hamburger styles */
        .hamburger {
          display: none;
          flex-direction: column;
          cursor: pointer;
          width: 24px;
          height: 18px;
          justify-content: space-between;
        }

        .hamburger div {
          height: 3px;
          background: white;
          border-radius: 2px;
        }

        /* Responsive */
        @media (max-width: 600px) {
          nav {
            flex-wrap: nowrap;
          }
          .hamburger {
            display: flex;
          }
          .links {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: #007BFF;
            flex-direction: column;
            gap: 0;
            overflow: hidden;
            max-height: 0;
            transition: max-height 0.3s ease;
            border-bottom-left-radius: 8px;
            border-bottom-right-radius: 8px;
            z-index: 1000;
          }
          .links.open {
            max-height: 300px; /* enough to show all links */
          }
          .link, .btn-logout {
            width: 100%;
            text-align: left;
            padding: 12px 1.5rem;
            border-top: 1px solid rgba(255,255,255,0.2);
          }
          .brand {
            flex-grow: 1;
          }
        }
      `}</style>

      <nav role="navigation" aria-label="Main Navigation">
        <div className="brand">🧭 Heritage Monitor</div>

        <button
          className="hamburger"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={toggleMenu}
        >
          <div />
          <div />
          <div />
        </button>

        <div className={`links ${menuOpen ? "open" : ""}`}>
          {!user ? (
            <>
              <Link
                to="/register"
                className={`link ${location.pathname === "/register" ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                Register
              </Link>
              <Link
                to="/login"
                className={`link ${location.pathname === "/login" ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/dashboard"
                className={`link ${location.pathname === "/dashboard" ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/crack-detector"
                className={`link ${location.pathname === "/crack-detector" ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                Crack Detector
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="btn-logout"
                aria-label="Logout"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;
