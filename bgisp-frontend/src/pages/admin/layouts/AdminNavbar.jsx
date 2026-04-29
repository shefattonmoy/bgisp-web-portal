
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { jwtDecode } from 'jwt-decode';
import { 
  faTachometerAlt, 
  faLayerGroup,
  faMap,
  faChartLine,
  faCog,
  faUserCircle,
  faUser,
  faSignOutAlt,
  faExpand,
  faBars,
  faTimes,
  faDashboard,
  faHome
} from '@fortawesome/free-solid-svg-icons';

import logo from '../../../assets/images/bgisp-logo.png'; 

const AdminNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  // Check viewport size and auth status
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 992);
    };

    const checkAuth = () => {
      const accessToken = localStorage.getItem('access_token');
      
      if (accessToken) {
        try {
          const decoded = jwtDecode(accessToken);
          const currentTime = Date.now() / 1000;
          
          if (decoded.exp > currentTime) {
            setUser({
              username: decoded.username || 'User',
            });
            setIsAuthenticated(true);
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

    handleResize();
    checkAuth();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleCleanup = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setIsAuthenticated(false);
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleLogout = () => {
    navigate('/logout');
  };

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
          background: '#008080', 
          marginLeft: '0px',
          position: 'fixed',
          top: 0,
          right: 0,
          left: 0,
          zIndex: 1030,
          boxShadow: '0 14px 28px rgba(0,0,0,.25),0 10px 10px rgba(0,0,0,.22)',
          padding: '5px 10px',
        }}
      >
        {/* Left navbar links - Logo and Brand */}
        <div className="d-flex align-items-center" style={{ flex: '1 1 auto', minWidth: 0 }}>
          <img 
            src={logo} 
            alt="Logo" 
            style={{ 
              height: '50px', 
              marginRight: '10px',
              flexShrink: 0
            }}
          />
          <div 
            className="title-txt" 
            style={{ 
              minWidth: 0,
              overflow: 'hidden',
              flex: '1 1 auto'
            }}
          >
            <div style={{
              color: 'rgb(240, 203, 135)',
              fontSize: isMobileView ? '14px' : 'clamp(14px, 1.5vw, 18px)',
              fontWeight: 700,
              lineHeight: 1.2,
              fontFamily: 'Roboto, Noto Sans, Helvetica, Arial, sans-serif',
              whiteSpace: 'normal',
              overflow: 'visible',
              textOverflow: 'clip',
              wordBreak: 'break-word'
            }}>
              Bangladesh Geographical Information System Platform
            </div>
            <div style={{
              color: '#e7f1f3',
              fontSize: isMobileView ? '12px' : 'clamp(12px, 1vw, 14px)',
              fontWeight: 700,
              lineHeight: 1.2,
              fontFamily: 'Roboto, Noto Sans, Helvetica, Arial, sans-serif',
              whiteSpace: 'normal',
              overflow: 'visible',
              textOverflow: 'clip',
              wordBreak: 'break-word'
            }}>
              Bangladesh Bureau of Statistics (BBS)
            </div>
          </div>
        </div>

        {/* Desktop Menu - Center navbar links */}
        <ul className="navbar-nav ms-auto d-none d-lg-flex" style={{ flexShrink: 0 }}>
          <li className="nav-item mx-1">
            <Link to="/home" className="nav-link text-white">
              <FontAwesomeIcon icon={faHome} className="me-1" />
              <span>Home</span>
            </Link>
          </li>
          <li className="nav-item mx-1">
            <Link to="/map_view" className="nav-link text-white">
              <FontAwesomeIcon icon={faMap} className="me-1" />
              <span>Map View</span>
            </Link>
          </li>
          <li className="nav-item mx-1">
            <Link to="/layers" className="nav-link text-white">
              <FontAwesomeIcon icon={faLayerGroup} className="me-1" />
              <span>Layers</span>
            </Link>
          </li>
          <li className="nav-item mx-1">
            <Link to="/analytics" className="nav-link text-white">
              <FontAwesomeIcon icon={faChartLine} className="me-1" />
              <span>Analytics</span>
            </Link>
          </li>
        </ul>

        {/* Right navbar links */}
        <div className="ms-auto d-flex align-items-center" style={{ flexShrink: 0 }}>
          
          {/* User dropdown or login button - hidden on mobile */}
          {!isMobileView && (
            isAuthenticated ? (
              <div className="dropdown">
                <button 
                  className="nav-link text-white dropdown-toggle" 
                  id="userDropdown" 
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  style={{ padding: '0.5rem' }}
                >
                  <FontAwesomeIcon icon={faUserCircle} className="me-1" />
                  {user?.username || 'Guest'}
                </button>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
                  <li>
                    <Link to="/profile" className="dropdown-item">
                      <FontAwesomeIcon icon={faUser} className="me-2" />
                      Profile
                    </Link>
                  </li>
                  <li>
                    <Link to="/settings" className="dropdown-item">
                      <FontAwesomeIcon icon={faCog} className="me-2" />
                      Settings
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item" onClick={handleLogout}>
                      <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <button 
                className="nav-link text-white" 
                onClick={handleLogin}
                style={{ padding: '0.5rem' }}
              >
                <FontAwesomeIcon icon={faUserCircle} className="me-1" />
                Login
              </button>
            )
          )}

          {/* Fullscreen button - hidden on mobile */}
          <div className="d-none d-lg-block me-2">
            <button 
              className="nav-link text-white" 
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen"
              style={{ padding: '0.5rem' }}
            >
              <FontAwesomeIcon icon={faExpand} />
            </button>
          </div>
          
          {/* Mobile menu toggle button */}
          <div className="d-lg-none ms-2">
            <button 
              className="nav-link text-white" 
              onClick={toggleMenu}
              aria-label="Toggle menu"
              style={{ padding: '0.5rem' }}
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
            position: 'fixed',
            top: '60px',
            left: 0,
            right: 0,
            background: '#008080',
            zIndex: 1029,
            boxShadow: '0 4px 8px rgba(0,0,0,.25)',
            padding: '10px 0',
            borderTop: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <Link to="/home" className="nav-link text-white d-block py-2 px-3" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faHome} className="me-2" />
            <span>Home</span>
          </Link>
          <Link to="/map_view" className="nav-link text-white d-block py-2 px-3" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faMap} className="me-2" />
            <span>Map View</span>
          </Link>
          <Link to="/layers" className="nav-link text-white d-block py-2 px-3" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faLayerGroup} className="me-2" />
            <span>Layers</span>
          </Link>
          <Link to="/analytics" className="nav-link text-white d-block py-2 px-3" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faChartLine} className="me-2" />
            <span>Analytics</span>
          </Link>
          
          {/* Moved username section for mobile view - after analytics */}
          {isAuthenticated && (
            <div className="px-3 pt-1 border-top border-light" style={{ background: '#948d2fff' }}>
              <div className="nav-link text-white d-block py-2">
                <FontAwesomeIcon icon={faUserCircle} className="me-2" />
                <span>{user?.username || 'Guest'}</span>
              </div>
            </div>
          )}
          
          {/* Mobile auth options */}
          <div className="px-3 ">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="nav-link text-white d-block py-2" onClick={toggleMenu}>
                  <FontAwesomeIcon icon={faUser} className="me-2" />
                  <span>Profile</span>
                </Link>
                <Link to="/settings" className="nav-link text-white d-block py-2" onClick={toggleMenu}>
                  <FontAwesomeIcon icon={faCog} className="me-2" />
                  <span>Settings</span>
                </Link>
                <button className="nav-link text-white d-block py-2 w-100 text-start" onClick={() => { handleLogout(); toggleMenu(); }}>
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button className="nav-link text-white d-block py-2 w-100 text-start" onClick={() => { handleLogin(); toggleMenu(); }}>
                <FontAwesomeIcon icon={faUserCircle} className="me-2" />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminNavbar;