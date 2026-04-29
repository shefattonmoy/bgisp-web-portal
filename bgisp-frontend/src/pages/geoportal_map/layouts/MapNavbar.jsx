import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { jwtDecode } from "jwt-decode";
import {
  faHome,
  faInbox,
  faContactBook,
  faQuestion,
  faPeopleGroup,
  faExpand,
  faBars,
  faTimes,
  faMapLocationDot,
  faUserCircle,
  faChevronDown,
  faTachometerAlt,
  faUser,
  faSignOutAlt,
  faSignInAlt
} from "@fortawesome/free-solid-svg-icons";

import logo from "../../../assets/images/bgisp-logo.png";

const MapNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  /* ================= AUTH CHECK ================= */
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
            
            // Check for admin role
            const role = decoded.user_role || decoded.role || "";
            setUserRole(role);
            
            // Check if user is admin (either username is 'admin' or user_role is 'admin')
            const isUserAdmin = (decoded.username === "admin") || (role === "admin");
            setIsAdmin(isUserAdmin);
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
    setUserRole("");
    setIsAdmin(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setIsAuthenticated(false);
    setUserName("");
    setUserRole("");
    setIsAdmin(false);
    window.location.href = "/login";
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 992);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      <nav
        className="main-header navbar navbar-expand navbar-dark border-0 elevation-4"
        style={{
          background: "linear-gradient(135deg, #e8eef2 0%, #ffffff 100%)",
          marginLeft: "0px",
          position: "fixed",
          top: 0,
          right: 0,
          left: 0,
          zIndex: 1030,
          boxShadow: "0 14px 28px rgba(0,0,0,.25),0 10px 10px rgba(0,0,0,.22)",
          padding: "12px 10px",
        }}
      >
        {/* Left navbar links - Logo and Brand */}
        <div
          className="d-flex align-items-center"
          style={{ flex: "1 1 auto", minWidth: 0 }}
        >
          <img
            src={logo}
            alt="Logo"
            style={{
              height: "40px",
              marginRight: "10px",
              flexShrink: 0,
            }}
          />
          <div
            className="title-txt"
            style={{
              minWidth: 0,
              overflow: "hidden",
              flex: "1 1 auto",
            }}
          >
            <div
              style={{
                color: "rgb(8, 8, 8)",
                fontSize: isMobileView ? "14px" : "clamp(14px, 1.5vw, 20px)",
                fontWeight: 700,
                lineHeight: 1.2,
                fontFamily: "Roboto, Noto Sans, Helvetica, Arial, sans-serif",
                whiteSpace: "normal",
                overflow: "visible",
                textOverflow: "clip",
                wordBreak: "break-word",
              }}
            >
              Bangladesh GIS Platform 
            </div>
            <div style={{ color: "#f3a30e", fontWeight: 600 }}>
              Integrated Geoportal Map
            </div>
          </div>
        </div>

        {/* Desktop Menu - Center navbar links */}
        <ul
          className="navbar-nav ms-auto d-none d-lg-flex align-items-center"
          style={{ flexShrink: 0 }}
        >
          <li className="nav-item mx-1">
            <Link to="/home" className="nav-link text-black">
              <FontAwesomeIcon icon={faHome} className="me-1" />
              <span>Home</span>
            </Link>
          </li>
          <li className="nav-item mx-1">
            <Link 
              to="/data-viewer" 
              rel="noopener noreferrer" 
              className="nav-link text-black"
            >
              <FontAwesomeIcon icon={faInbox} className="me-1" />
              <span>Data Viewer</span>
            </Link>
          </li>
          <li className="nav-item mx-1">
            <Link 
              to="/metadata" 
              rel="noopener noreferrer" 
              className="nav-link text-black"
            >
              <FontAwesomeIcon icon={faContactBook} className="me-1" />
              <span>Metadata</span>
            </Link>
          </li>
          
          {/* Geocode Map - Only show for admin users */}
          {isAdmin && (
            <li className="nav-item mx-1">
              <Link 
                to="/geocode-management"  
                rel="noopener noreferrer" 
                className="nav-link text-black"
              >
                <FontAwesomeIcon icon={faMapLocationDot} className="me-2" />
                <span>Geocode Map</span>
              </Link>
            </li>
          )}

          {/* Authentication Links */}
          {isAuthenticated ? (
            <li className="nav-item dropdown ms-2">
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
            <li className="nav-item ms-2">
              <Link className="nav-link text-black" to="/login">
                <FontAwesomeIcon icon={faSignInAlt} /> Sign In
              </Link>
            </li>
          )}
        </ul>

        {/* Right navbar links */}
        <div className="ms-auto d-flex align-items-center" style={{ flexShrink: 0 }}>
          {/* Fullscreen button - hidden on mobile */}
          <div className="d-none d-lg-block">
            <button
              className="nav-link text-black"
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen"
              style={{ padding: "0.5rem" }}
            >
              <FontAwesomeIcon icon={faExpand} />
            </button>
          </div>

          {/* Mobile menu toggle button */}
          <div className="d-lg-none">
            <button
              className="nav-link text-black"
              onClick={toggleMenu}
              aria-label="Toggle menu"
              style={{ padding: "0.5rem" }}
            >
              <FontAwesomeIcon icon={isMenuOpen ? faTimes : faBars} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div
          className="d-lg-none"
          style={{
            position: "fixed",
            top: "60px",
            left: 0,
            right: 0,
            background: "#008080",
            zIndex: 1029,
            boxShadow: "0 4px 8px rgba(0,0,0,.25)",
            padding: "10px 0",
            borderTop: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Link
            to="/home"
            className="nav-link text-black d-block py-2 px-3"
            onClick={toggleMenu}
          >
            <FontAwesomeIcon icon={faHome} className="me-2" />
            <span>Home</span>
          </Link>
          
          {/* Geocode Map - Only show for admin users in mobile menu */}
          {isAdmin && (
            <Link
              to="/geocode-management"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link text-black d-block py-2 px-3"
              onClick={toggleMenu}
            >
              <FontAwesomeIcon icon={faMapLocationDot} className="me-2" />
              <span>Geocode Management</span>
            </Link>
          )}
          
          <Link
            to="/data-viewer"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link text-black d-block py-2 px-3"
            onClick={toggleMenu}
          >
            <FontAwesomeIcon icon={faInbox} className="me-2" />
            <span>Data Viewer</span>
          </Link>
          <Link
            to="/metadata"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link text-black d-block py-2 px-3"
            onClick={toggleMenu}
          >
            <FontAwesomeIcon icon={faContactBook} className="me-2" />
            <span>Metadata</span>
          </Link>
          <Link
            to="/about"
            className="nav-link text-black d-block py-2 px-3"
            onClick={toggleMenu}
          >
            <FontAwesomeIcon icon={faQuestion} className="me-2" />
            <span>About Us</span>
          </Link>
          <Link
            to="/contact"
            className="nav-link text-black d-block py-2 px-3"
            onClick={toggleMenu}
          >
            <FontAwesomeIcon icon={faPeopleGroup} className="me-2" />
            <span>Contact</span>
          </Link>
          
          {/* Mobile Authentication Links */}
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="nav-link text-black d-block py-2 px-3"
                onClick={toggleMenu}
              >
                <FontAwesomeIcon icon={faTachometerAlt} className="me-2" />
                <span>Dashboard</span>
              </Link>
              <Link
                to="/profile"
                className="nav-link text-black d-block py-2 px-3"
                onClick={toggleMenu}
              >
                <FontAwesomeIcon icon={faUser} className="me-2" />
                <span>Profile</span>
              </Link>
              <button
                className="nav-link text-black d-block py-2 px-3 w-100 text-start"
                onClick={() => {
                  handleLogout();
                  toggleMenu();
                }}
                style={{ background: "transparent", border: "none" }}
              >
                <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="nav-link text-black d-block py-2 px-3"
              onClick={toggleMenu}
            >
              <FontAwesomeIcon icon={faSignInAlt} className="me-2" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      )}
    </>
  );
};

export default MapNavbar;