import React, { useState, useEffect,useRef } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { jwtDecode } from "jwt-decode";

import {
  faHome,
  faInbox,
  faExpand,
  faContactBook,
  faMapLocationDot,
  faUserCircle,
  faChevronDown,
  faTachometerAlt,
  faUser,
  faSignOutAlt,
  faSignInAlt,
} from "@fortawesome/free-solid-svg-icons";

import logo from "../../../assets/images/bgisp-logo.png";

  const MapNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");

  /* ================= Nav Bar hight AUTH CHECK ================= */

  const headerRef = useRef(null);
  useEffect(() => {
    if (!headerRef.current) return;
    const observer = new ResizeObserver(entries => {
      const height = entries[0].contentRect.height;

      // expose navbar height to CSS
      document.documentElement.style.setProperty(
        "--navbar-height",
        `${height}px`
      );
    });

    observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);


  useEffect(() => {
    const checkAuthStatus = () => {
      const accessToken = localStorage.getItem("access_token");

      if (accessToken) {
        try {
          const decoded = jwtDecode(accessToken);
          const currentTime = Date.now() / 1000;

          if (decoded.exp > currentTime) {
            setIsAuthenticated(true);
            setUserName(decoded.username || "User");
          } else {
            handleCleanup();
          }
        } catch (error) {
          console.error("Token decoding error:", error);
          handleCleanup();
        }
      } else {
        handleCleanup();
      }
    };

    checkAuthStatus();
    window.addEventListener("storage", checkAuthStatus);
    return () => window.removeEventListener("storage", checkAuthStatus);
  }, []);

  const handleCleanup = () => {
    localStorage.removeItem("access_token");
    setIsAuthenticated(false);
    setUserName("");
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setIsAuthenticated(false);
    setUserName("");
    window.location.href = "/login";
  };



  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <>
      <nav
      ref={headerRef}
        className="main-header navbar navbar-expand navbar-dark elevation-4"
        style={{
          background: "linear-gradient(135deg, #e8eef2 0%, #ffffff 100%)",
          position: "fixed",
          top: 0,
          right: 0,
          left: 0,
          zIndex: 1030,
          padding: "12px 10px",
        }}
      >
        {/* Logo */}
        <div className="d-flex align-items-center">
          <img src={logo} alt="Logo" style={{ height: "40px", marginRight: "10px" }} />
          <div>
            <div style={{ color: "#080808", fontWeight: 700, fontSize: "clamp(14px, 1.5vw, 20px)", lineHeight: 1.2 }}>
              Bangladesh GIS Platform 
            </div>
             <div style={{ color: "#f5a40e", fontWeight: 600 }}>
              Geocode Map
            </div>
          </div>
        </div>

        {/* Desktop Menu */}
        <ul className="navbar-nav ms-auto d-none d-lg-flex">
          <li className="nav-item">
            <Link to="/home" className="nav-link text-black">
              <FontAwesomeIcon icon={faHome} /> Home
            </Link>
          </li>

          <li className="nav-item">
            <Link to="/geoportal-map" className="nav-link text-black">
              <FontAwesomeIcon icon={faMapLocationDot} /> Geoportal Map
            </Link>
          </li>

          <li className="nav-item">
            <Link to="/geocode-home" className="nav-link text-black">
              <FontAwesomeIcon icon={faContactBook} /> Geocode Tabular
            </Link>
          </li>

          <li className="nav-item">
            <Link to="/geocode-reports" className="nav-link text-black">
              <FontAwesomeIcon icon={faContactBook} /> Reports on Geocode
            </Link>
          </li>

          {isAuthenticated ? (
            <li className="nav-item dropdown">
              <a
                className="nav-link text-black"
                href="#!"
                data-bs-toggle="dropdown"
              >
                <FontAwesomeIcon icon={faUserCircle} /> {userName}{" "}
                <FontAwesomeIcon icon={faChevronDown} />
              </a>

              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <Link className="dropdown-item" to="/dashboard">
                    <FontAwesomeIcon icon={faTachometerAlt} /> Dashboard
                  </Link>
                </li>
                <li>
                  <Link className="dropdown-item" to="/profile">
                    <FontAwesomeIcon icon={faUser} /> Profile
                  </Link>
                </li>
                <li>
                  <button className="dropdown-item" onClick={handleLogout}>
                    <FontAwesomeIcon icon={faSignOutAlt} /> Logout
                  </button>
                </li>
              </ul>
            </li>
          ) : (
            <li className="nav-item">
              <Link className="nav-link text-black" to="/login">
                <FontAwesomeIcon icon={faSignInAlt} /> Sign In
              </Link>
            </li>
          )}
        </ul>

        <div className="d-none d-lg-block mx-2">
          <button className="nav-link text-black" onClick={toggleFullscreen}>
            <FontAwesomeIcon icon={faExpand} />
          </button>
        </div>
        
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div style={{ position: "fixed", top: "70px", left: 0, right: 0, background: "#008080" }}>
          <Link to="/home" className="nav-link text-black" onClick={toggleMenu}>Home</Link>
          <Link to="/about" className="nav-link text-black" onClick={toggleMenu}>About</Link>
          <Link to="/layers" className="nav-link text-black" onClick={toggleMenu}>Contact</Link>
          <Link to="/analytics" className="nav-link text-black" onClick={toggleMenu}>Credit</Link>
        </div>
      )}
    </>
  );
};

export default MapNavbar;
