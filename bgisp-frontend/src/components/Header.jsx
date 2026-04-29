// src/components/Header.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { jwtDecode } from "jwt-decode";
import {
  faHome,
  faPhone,
  faBuilding,
  faInfoCircle,
  faConciergeBell,
  faMap,
  faUsers,
  faSignInAlt,
  faGlobe,
  faUserCircle,
  faTachometerAlt,
  faUser,
  faSignOutAlt,
  faChevronDown
} from "@fortawesome/free-solid-svg-icons";

import logo from '../assets/images/bgisp-logo.png';

const NavbarPagesHeader = ({ language, toggleLanguage, translations }) => {
  const [brandText, setBrandText] = useState("Bangladesh GIS Platform");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const t = translations[language];

  // Check authentication status on component mount
  useEffect(() => {
    const checkAuthStatus = () => {
      const accessToken = localStorage.getItem('access_token');
      
      if (accessToken) {
        try {
          const decoded = jwtDecode(accessToken);
          const currentTime = Date.now() / 1000;
          
          if (decoded.exp > currentTime) {
            setIsAuthenticated(true);
            setUserName(decoded.username || 'User');
          } else {
            handleCleanup();
          }
        } catch (error) {
          console.error('Token decoding error:', error);
          handleCleanup();
        }
      } else {
        handleCleanup();
      }
    };

    checkAuthStatus();
    
    // Listen for authentication changes
    window.addEventListener('storage', checkAuthStatus);
    
    return () => {
      window.removeEventListener('storage', checkAuthStatus);
    };
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCleanup = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUserName("");
  };

  // Handle logout function
  const handleLogout = () => {
    handleCleanup();
    navigate('/');
  };

  // Handle responsive brand text
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setBrandText("BGISP");
      } else if (window.innerWidth < 1400) {
        setBrandText("BGISP");
      } else {
        setBrandText("BGISP");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      <style>
        {`
          .navbar-custom {
            background: #FFFFFF !important;
            transition: all 0.3s ease;
            box-shadow: 0 4px 18px rgba(0, 0, 0, 0.1);
          }
          
          .navbar-custom.scrolled {
            background: #FFFFFF !important;
            padding-top: 0.3rem;
            padding-bottom: 0.3rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          }
          
          .navbar-brand-custom {
            font-weight: 700;
            font-size: 1.5rem;
            color: #000000 !important;
            display: flex;
            align-items: center;
            transition: all 0.3s ease;
          }
          
          .navbar-brand-custom:hover {
            transform: translateY(-1px);
          }
          
          .nav-link-custom {
            color: #000000 !important;
            font-weight: 500;
            padding: 0.5rem 1rem !important;
            margin: 0 0.1rem;
            border-radius: 6px;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
          }
          
          .nav-link-custom::before {
            content: '';
            position: absolute;
            bottom: 0;
            left: 0;
            width: 0;
            height: 2px;
            background: linear-gradient(90deg, #4FD1C5, #81E6D9);
            transition: width 0.3s ease;
          }
          
          .nav-link-custom:hover {
            color: #000000 !important;
            background: rgba(79, 209, 197, 0.1);
            transform: translateY(-1px);
          }
          
          .nav-link-custom:hover::before {
            width: 100%;
          }

          .logo-text {
            color: black;
          }
          
          .dropdown-toggle-custom {
            display: flex;
            align-items: center;
            position: relative;
          }
          
          .dropdown-toggle-custom::after {
            display: none;
          }
          
          .dropdown-chevron {
            margin-left: 0.5rem;
            transition: transform 0.3s ease;
            font-size: 0.7rem;
            opacity: 0.8;
            color: #000000;
          }
          
          .dropdown-toggle-custom[aria-expanded="true"] .dropdown-chevron {
            transform: rotate(180deg);
          }
          
          .dropdown-menu-custom {
            background: white;
            border: none;
            border-radius: 8px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
            padding: 0.5rem 0;
            margin-top: 0.5rem !important;
          }
          
          .dropdown-item-custom {
            padding: 0.7rem 1.5rem;
            font-weight: 500;
            color: #2D3748;
            transition: all 0.2s ease;
            border-left: 3px solid transparent;
          }
          
          .dropdown-item-custom:hover {
            background: linear-gradient(90deg, #0b76fa, #3ef7d2);
            color: #1A202C;
            border-left: 3px solid #4FD1C5;
            padding-left: 1.7rem;
          }
          
          .language-btn {
            background: rgba(0, 0, 0, 0.05);
            border: 1px solid rgba(0, 0, 0, 0.1);
            color: #000000;
            border-radius: 6px;
            padding: 0.4rem 0.8rem;
            font-weight: 500;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            margin-left: 0.5rem;
          }
          
          .language-btn:hover {
            background: rgba(0, 0, 0, 0.1);
            transform: translateY(-1px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          }
          
          /* Active language button styling */
          .language-btn-active {
            background: rgba(79, 209, 197, 0.2);
            border-color: #4FD1C5;
            color: #2C7A7B;
          }
          
          .navbar-toggler-custom {
            border: 1px solid rgba(0, 0, 0, 0.3);
            padding: 0.25rem 0.5rem;
          }
          
          .navbar-toggler-custom:focus {
            box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.5);
          }
          
          .navbar-toggler-icon-custom {
            background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%280, 0, 0, 0.8%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
          }
          
          .user-name {
            max-width: 120px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: #000000;
          }
          
          @media (max-width: 991px) {
            .dropdown-menu-custom {
              margin-left: 1rem;
              margin-right: 1rem;
              box-shadow: none;
              border: 1px solid rgba(0, 0, 0, 0.1);
            }
            
            .nav-link-custom {
              margin: 0.1rem 0;
            }
          }
          
          @media (max-width: 768px) {
            .navbar-brand-custom {
              font-size: 1.3rem;
            }
            
            .user-name {
              max-width: 100px;
            }
          }
        `}
      </style>

      <nav className={`navbar navbar-expand-lg fixed-top navbar-custom ${isScrolled ? 'scrolled' : ''}`}>
        <div className="container-fluid">
          <Link className="navbar-brand navbar-brand-custom ps-2" to="/">
            <img
              src={logo}
              alt="Logo"
              width="40"
              height="40"
              className="d-inline-block align-text-top me-2"
            />
            <span className="logo-text">{brandText}</span>
          </Link>
          <button
            className="navbar-toggler navbar-toggler-custom"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon navbar-toggler-icon-custom"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-lg-center">
              <li className="nav-item">
                <Link className="nav-link nav-link-custom" to="/">
                  <FontAwesomeIcon icon={faHome} className="me-1" /> {t.home}
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link nav-link-custom" to="/organization">
                  <FontAwesomeIcon icon={faUsers} className="me-1" /> {t.organization}
                </Link>
              </li>

              {/* Properties with dropdown */}
              <li className="nav-item dropdown">
                <a
                  className="nav-link nav-link-custom dropdown-toggle-custom"
                  href="#"
                  id="propertiesDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <FontAwesomeIcon icon={faBuilding} className="me-1" /> {t.committees}
                  <FontAwesomeIcon icon={faChevronDown} className="dropdown-chevron" />
                </a>
                <ul className="dropdown-menu dropdown-menu-custom" aria-labelledby="propertiesDropdown">
                  <li>
                    <Link 
                      className="dropdown-item dropdown-item-custom" 
                      to="/executive-committee"
                      rel="noopener noreferrer"
                    >
                      {t.executiveCommittee}
                    </Link>
                  </li>
                  <li>
                    <Link 
                      className="dropdown-item dropdown-item-custom" 
                      to="/technical-committee"
                      rel="noopener noreferrer"
                    >
                      {t.technicalCommittee}
                    </Link>
                  </li>
                  <li>
                    <Link 
                      className="dropdown-item dropdown-item-custom" 
                      to="/sub-committees"
                      rel="noopener noreferrer"
                    >
                      {t.subCommittees}
                    </Link>
                  </li>
                </ul>
              </li>

              {/* About with dropdown */}
              <li className="nav-item dropdown">
                <a
                  className="nav-link nav-link-custom dropdown-toggle-custom"
                  href="#"
                  id="aboutDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <FontAwesomeIcon icon={faInfoCircle} className="me-1" /> {t.tools}
                  <FontAwesomeIcon icon={faChevronDown} className="dropdown-chevron" />
                </a>
                <ul className="dropdown-menu dropdown-menu-custom" aria-labelledby="aboutDropdown">
                  <li>
                    <Link className="dropdown-item dropdown-item-custom" to="/geoportal-map"
                      rel="noopener noreferrer">
                      {t.integratedGeoportal}
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item dropdown-item-custom" to="/geocode-management"
                      rel="noopener noreferrer">
                      {t.geocodeMap}
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item dropdown-item-custom" to="/geocode-home"
                      rel="noopener noreferrer">
                      {t.geocodeManagement}
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item dropdown-item-custom" to="/time-series-analysis"
                      rel="noopener noreferrer">
                      {t.timeSeriesAnalysis}
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Services with dropdown */}
              <li className="nav-item dropdown">
                <a
                  className="nav-link nav-link-custom dropdown-toggle-custom"
                  href="#"
                  id="servicesDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <FontAwesomeIcon icon={faConciergeBell} className="me-1" /> {t.others}
                  <FontAwesomeIcon icon={faChevronDown} className="dropdown-chevron" />
                </a>
                <ul className="dropdown-menu dropdown-menu-custom" aria-labelledby="servicesDropdown">
                  <li>
                    <Link className="dropdown-item dropdown-item-custom" to="/focal-point" 
                      rel="noopener noreferrer">
                      {t.focalPersons}
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item dropdown-item-custom" to="/gallery" 
                      rel="noopener noreferrer">
                      {t.gallery}
                    </Link>
                  </li>
                </ul>
              </li>

              {isAuthenticated ? (
                // User dropdown when authenticated
                <li className="nav-item dropdown">
                  <a
                    className="nav-link nav-link-custom dropdown-toggle-custom"
                    href="#"
                    id="userDropdown"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <FontAwesomeIcon icon={faUserCircle} className="me-1" /> 
                    <span className="user-name">{window.innerWidth > 768 ? userName : ''}</span>
                    <FontAwesomeIcon icon={faChevronDown} className="dropdown-chevron" />
                  </a>
                  <ul className="dropdown-menu dropdown-menu-custom dropdown-menu-end" aria-labelledby="userDropdown">
                    <li>
                      <Link className="dropdown-item dropdown-item-custom" to="/dashboard">
                        <FontAwesomeIcon icon={faTachometerAlt} className="me-2" /> 
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item dropdown-item-custom" to="/profile">
                        <FontAwesomeIcon icon={faUser} className="me-2" /> 
                        Profile
                      </Link>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item dropdown-item-custom" onClick={handleLogout}>
                        <FontAwesomeIcon icon={faSignOutAlt} className="me-2" /> 
                        Logout
                      </button>
                    </li>
                  </ul>
                </li>
              ) : (
                // Sign in link when not authenticated
                <li className="nav-item">
                  <Link className="nav-link nav-link-custom" to="/login">
                    <FontAwesomeIcon icon={faSignInAlt} className="me-1" /> {t.signIn}
                  </Link>
                </li>
              )}

              <li className="nav-item">
                {/* Language Toggle Button */}
                <button
                  className={`language-btn ${language === 'BN' ? 'language-btn-active' : ''}`}
                  onClick={toggleLanguage}
                  aria-label="Toggle language"
                >
                  <FontAwesomeIcon icon={faGlobe} className="me-1" />
                  {language === 'EN' ? 'EN' : 'BN'}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
};

export default NavbarPagesHeader;