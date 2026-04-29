import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHome,
  faInbox,
  faContactBook,
  faQuestion,
  faPeopleGroup,
  faExpand,
  faBars,
  faTimes
} from '@fortawesome/free-solid-svg-icons';

import logo from '../../../assets/images/bgisp-logo.png'; 

const AuthNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 992);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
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
            <Link to="/about" className="nav-link text-white">
              <FontAwesomeIcon icon={faInbox} className="me-1" />
              <span>About Us</span>
            </Link>
          </li>
          <li className="nav-item mx-1">
            <Link to="/layers" className="nav-link text-white">
              <FontAwesomeIcon icon={faContactBook} className="me-1" />
              <span>Contact</span>
            </Link>
          </li>
          {/* <li className="nav-item mx-1">
            <Link to="/admin/dashboard" className="nav-link text-white">
              <FontAwesomeIcon icon={faQuestion} className="me-1" />
              <span>FAQ</span>
            </Link>
          </li>
          <li className="nav-item mx-1">
            <Link to="/analytics" className="nav-link text-white">
              <FontAwesomeIcon icon={faPeopleGroup} className="me-1" />
              <span>Credit</span>
            </Link>
          </li> */}
        </ul>

        {/* Right navbar links */}
        <div className="ms-auto d-flex" style={{ flexShrink: 0 }}>
          {/* Fullscreen button - hidden on mobile */}
          <div className="d-none d-lg-block">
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
          <div className="d-lg-none">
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
          <Link to="/about" className="nav-link text-white d-block py-2 px-3" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faInbox} className="me-2" />
            <span>About Us</span>
          </Link>
          <Link to="/layers" className="nav-link text-white d-block py-2 px-3" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faContactBook} className="me-2" />
            <span>Contact</span>
          </Link>
          <Link to="/admin/dashboard" className="nav-link text-white d-block py-2 px-3" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faQuestion} className="me-2" />
            <span>FAQ</span>
          </Link>
          <Link to="/analytics" className="nav-link text-white d-block py-2 px-3" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faPeopleGroup} className="me-2" />
            <span>Credit</span>
          </Link>
        </div>
      )}
    </>
  );
};

export default AuthNavbar;