// src/pages/geocode_management/layouts/GeoManagementHeader.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext'; // Import AuthContext
import '../../../styles/App.css';
import { 
  FaHome, 
  FaEdit, 
  FaChartBar, 
  FaChevronDown,
  FaGlobe,
  FaMapMarkedAlt,
  FaCheckCircle,
  FaEye,
  FaBorderAll,
  FaMap,
  FaDrawPolygon,
  FaClipboardCheck,
  FaFileAlt,
  FaPlus, 
  FaUserCircle
} from 'react-icons/fa';

import logo from '../../../assets/images/bgisp-logo.png';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, isAuthenticated, logout } = useAuth(); // Use auth context
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Get username from currentUser context
  const username = currentUser?.username || null;

  // Close dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    const redirectPath = logout('Logged out successfully');
    navigate(redirectPath.pathname, { state: redirectPath.state });
  };

  // Check if current path is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo-section">
          <div className="logo">
            <Link className="navbar-brand navbar-brand-custom ps-2" to="">
              <img
                src={logo}
                alt="Logo"
                width="50"
                height="50"
                className="d-inline-block align-text-top"
              />
            </Link>
            <div>
              <h4 style={{ color: "rgb(14, 13, 13)", fontWeight: 600, margin: 0 }}>
                Bangladesh GIS Platform <span className="logo-highlight"></span>
              </h4>
              <div style={{ color: "#f1a310", fontWeight: 600, fontSize: "0.9rem", marginTop: "2px" }}>
                Geocode Management
              </div>
            </div>
          </div>
        </div>

        <div className="nav-menu">
          <nav className="nav-menu">
            <ul className="nav-list">
              <li className={`nav-item ${isActive('/') || isActive('/home') ? 'active' : ''}`}>
                <button
                  className="nav-link"
                  onClick={() => navigate('/home')}
                >
                  <span className="nav-text"><FaHome className="nav-icon" /> Home</span>
                </button>
              </li>
              <li className={`nav-item ${isActive('/geocode-home') ? 'active' : ''}`}>
                <button
                  className="nav-link"
                  onClick={() => navigate('/geocode-home')}
                >
                  <span className="nav-text"><FaEye className="nav-icon" /> At a Glance</span>
                </button>
              </li>
              <li className={`nav-item ${isActive('/geocode-add-new') ? 'active' : ''}`}>
                <button
                  className="nav-link"
                  onClick={() => navigate('/geocode-add-new')}
                >
                  <span className="nav-text"><FaPlus className="nav-icon" /> Add New</span>
                </button>
              </li>
              <li className={`nav-item ${isActive('/geocode-correction') ? 'active' : ''}`}>
                <button
                  className="nav-link"
                  onClick={() => navigate('/geocode-correction')}
                >
                  <span className="nav-text"><FaCheckCircle className="nav-icon" /> Correction</span>
                </button>
              </li>
              <li className={`nav-item ${isActive('/geocode-reports') ? 'active' : ''}`}>
                <button
                  className="nav-link"
                  onClick={() => navigate('/geocode-reports')}
                >
                  <span className="nav-text"><FaChartBar className="nav-icon" /> Reports</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>

        {/* User Dropdown - Now using AuthContext */}
        <div className="user-dropdown" ref={dropdownRef}>
          <ul className="nav">
            {isAuthenticated && username ? (
              <li className="nav-item dropdown">
                <button
                  className={`user-btn ${dropdownOpen ? 'open' : ''}`}
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  aria-expanded={dropdownOpen}
                >
                  <span className="avatar">👤</span>
                  <span className="username-text">{username}</span>
                  <FaChevronDown className={`arrow ${dropdownOpen ? 'rotated' : ''}`} />
                </button>

                <div className={`dropdown-menu ${dropdownOpen ? 'show' : ''}`}>
                  <button onClick={() => {
                    setDropdownOpen(false);
                    navigate('/dashboard');
                  }}>
                    Dashboard
                  </button>
                  <button onClick={() => {
                    setDropdownOpen(false);
                    navigate('/profile');
                  }}>
                    Profile
                  </button>
                  <button onClick={() => {
                    setDropdownOpen(false);
                    handleLogout();
                  }}>
                    Logout
                  </button>
                </div>
              </li>
            ) : (
              <li className="nav-item">
                <Link className="nav-link text-black" to="/login">
                  Sign In
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Inner CSS for dropdown + animation */}
      <style>
        {`
          .header-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 2rem;
          }

          .logo-section {
            flex: 1;
          }

          .logo {
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .nav-menu {
            display: flex;
            align-items: center;
            margin-right: 2rem;
          }

          .nav-list {
            display: flex;
            list-style: none;
            margin: 0;
            padding: 0;
            gap: 1rem;
          }

          .nav-item {
            position: relative;
          }

          .nav-link {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: none;
            border: none;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
            color: #4a5568;
            min-width: 80px;
            text-decoration: none;
          }

          .nav-link:hover {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
            transform: translateY(-2px);
          }

          .nav-item.active .nav-link {
            background: linear-gradient(135deg, #3b82f6, #1d4ed8);
            color: white;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
          }

          .nav-item.active .nav-link:hover {
            background: linear-gradient(135deg, #2563eb, #1e40af);
          }

          .nav-icon {
            font-size: 1.2rem;
            margin-bottom: 0.25rem;
          }

          .nav-text {
            font-size: 0.85rem;
            font-weight: 600;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          }

          .nav-item.active::after {
            content: '';
            position: absolute;
            bottom: -4px;
            left: 50%;
            transform: translateX(-50%);
            width: 4px;
            height: 4px;
            background: white;
            border-radius: 50%;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5);
          }

          .user-dropdown {
            position: relative;
            display: inline-block;
          }

          .user-btn {
            display: flex;
            align-items: center;
            gap: 8px;
            background: transparent;
            color: #080808;
            padding: 8px 16px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.3s ease;
            font-size: 14px;
            box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
          }

          .user-btn:hover {
            background: rgba(0, 0, 0, 0.04);
            border-color: rgba(0, 0, 0, 0.15);
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
          }

          .avatar {
            font-size: 16px;
          }

          .username-text {
            max-width: 120px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .arrow {
            transition: transform 0.3s ease;
            font-size: 10px;
            margin-left: 4px;
          }

          .user-btn.open .arrow,
          .arrow.rotated {
            transform: rotate(180deg);
          }

          .dropdown-menu {
            position: absolute;
            right: 0;
            top: 110%;
            background: #fff;
            min-width: 180px;
            border-radius: 10px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.15);
            overflow: hidden;
            opacity: 0;
            transform: translateY(-10px);
            pointer-events: none;
            transition: opacity 0.3s ease, transform 0.3s ease;
            z-index: 1000;
            border: 1px solid #e5e7eb;
          }

          .dropdown-menu.show {
            opacity: 1;
            transform: translateY(0);
            pointer-events: auto;
          }

          .dropdown-menu button {
            display: block;
            width: 100%;
            padding: 12px 16px;
            background: none;
            border: none;
            text-align: left;
            cursor: pointer;
            font-size: 14px;
            color: #374151;
            transition: background 0.2s;
            border-bottom: 1px solid #f3f4f6;
          }

          .dropdown-menu button:last-child {
            border-bottom: none;
          }

          .dropdown-menu button:hover {
            background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
            color: #3b82f6;
          }

          /* Mobile responsive */
          @media (max-width: 768px) {
            .header-container {
              flex-wrap: wrap;
              padding: 1rem;
              gap: 1rem;
            }

            .nav-menu {
              order: 3;
              width: 100%;
              margin-right: 0;
              margin-top: 1rem;
              justify-content: center;
            }

            .nav-list {
              width: 100%;
              justify-content: space-around;
              gap: 0.5rem;
            }

            .nav-link {
              min-width: 70px;
              padding: 0.5rem;
            }

            .nav-text {
              font-size: 0.75rem;
            }

            .nav-icon {
              font-size: 1rem;
            }

            .user-btn {
              font-size: 13px;
              padding: 8px 12px;
            }

            .dropdown-menu {
              min-width: 140px;
            }

            .dropdown-menu button {
              font-size: 13px;
              padding: 10px 12px;
            }
          }

          /* Tablet responsive */
          @media (min-width: 769px) and (max-width: 1024px) {
            .header-container {
              padding: 0 1.5rem;
            }

            .nav-menu {
              margin-right: 1rem;
            }

            .nav-link {
              min-width: 70px;
              padding: 0.5rem 0.75rem;
            }

            .nav-text {
              font-size: 0.8rem;
            }
          }

          /* Animation for nav items */
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .nav-item {
            animation: slideIn 0.3s ease-out;
            animation-fill-mode: both;
          }

          .nav-item:nth-child(1) { animation-delay: 0.1s; }
          .nav-item:nth-child(2) { animation-delay: 0.2s; }
          .nav-item:nth-child(3) { animation-delay: 0.3s; }
          .nav-item:nth-child(4) { animation-delay: 0.4s; }
          .nav-item:nth-child(5) { animation-delay: 0.5s; }
        `}
      </style>
    </header>
  );
};

export default Header;