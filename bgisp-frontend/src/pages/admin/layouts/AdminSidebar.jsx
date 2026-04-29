// src/pages/admin/components/AdminSidebar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAuth } from '../../../contexts/AuthContext';
import {
  faTachometerAlt,
  faUserCog,
  faCircle,
  faSignOutAlt,
  faChartBar,
  faInfoCircle,
  faChevronDown,
  faChevronRight,
  faChevronCircleRight,
  faBars,
  faTimes,
  faPenAlt
} from '@fortawesome/free-solid-svg-icons';

export default function AdminSidebar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, isAuthenticated, isAdmin, isMod, isFocalPoint } = useAuth();

  const closeMobileMenu = () => {
    if (window.innerWidth <= 1024) {
      setMobileOpen(false);
    }
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (e) => {
      const sidebar = document.querySelector('.main-sidebar');
      if (mobileOpen && sidebar && !sidebar.contains(e.target) && !e.target.closest('.mobile-menu-button')) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileOpen]);

  return (
    <>
      <style>
        {`
          /* Base Styles */
          .sidebar a.nav-link:hover {
            background-color: #728C00;
            color: #ffffff;
          }

          .nav-treeview .nav-link:hover {
            background-color: #FED8B1;
            color: #333;
          }

          .nav-item.active-item > .nav-link {
            background-color: #33b1c2;
          }

          .nav-item.de-active-item > .nav-link {
            background-color: #33b1c2;
          }
          
          .nav-treeview .nav-item {
            width: 100%;
          }

          .nav-treeview .nav-link {
            padding-left: 2rem;
          }

          /* CSS-only menu toggle */
          .menu-toggle {
            display: none;
          }
          
          .menu-toggle:not(:checked) ~ .nav-treeview {
            max-height: 0;
            opacity: 0;
            overflow: hidden;
          }
          
          .menu-toggle:checked ~ .nav-treeview {
            max-height: 500px;
            opacity: 1;
          }
          
          .menu-toggle-btn {
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
          }
          
          .menu-toggle-btn .menu-chevron {
            transition: transform 0.3s ease;
          }
          
          .menu-toggle:checked ~ .menu-toggle-btn .menu-chevron {
            transform: rotate(180deg);
          }

          /* Responsive Sidebar */
          .main-sidebar {
            position: fixed;
            top: 0;
            left: 0;
            width: 17rem;
            height: 100vh;
            z-index: 1000;
            background-color: #0f5963;
            box-shadow: 4px 0 10px -2px rgba(17, 17, 17, 0.29);
            transition: transform 0.3s ease-in-out;
            overflow-y: auto;
          }

          /* Mobile Overlay */
          .sidebar-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 999;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.3s, visibility 0.3s;
          }

          .sidebar-overlay.active {
            opacity: 1;
            visibility: visible;
          }

          /* Mobile Menu Button */
          .mobile-menu-button {
            position: fixed;
            top: 10px;
            left: 15px;
            z-index: 1100;
            background: #0f5963;
            color: white;
            border: none;
            border-radius: 4px;
            padding: 8px 12px;
            display: none;
          }

          /* Responsive Behavior */
          @media (max-width: 1024px) {
            .main-sidebar {
              transform: translateX(-100%);
            }

            .main-sidebar.mobile-open {
              transform: translateX(0);
            }

            .mobile-menu-button {
              display: block;
            }
          }
        `}
      </style>

      {/* Mobile Menu Button */}
      <button
        className="mobile-menu-button"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <FontAwesomeIcon icon={mobileOpen ? faTimes : faBars} />
      </button>

      {/* Overlay (visible on mobile when sidebar is open) */}
      <div
        className={`sidebar-overlay ${mobileOpen ? 'active' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`main-sidebar text-white ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar" style={{ margin: '65px 0px' }}>
          <nav className="mt-0">
            <ul className="nav nav-sidebar flex-column nav-flat nav-child-indent" data-widget="treeview" role="menu" data-accordion="false">

              {/* Dashboard - Accessible by Admin, Mod, FP */}
              {(isAdmin || isMod || isFocalPoint) && (
                <li className={`nav-item ${isActive('/dashboard') ? 'active-item' : 'de-active-item'}`}>
                  <Link to="/dashboard" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                    <FontAwesomeIcon icon={faTachometerAlt} className="nav-icon" />
                    <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Dashboard</p>
                  </Link>
                </li>
              )}

              {/* Administrative Section - Admin Only */}
              {isAdmin && (
                <li className="nav-item">
                  <input
                    type="checkbox"
                    id="administrative-menu"
                    className="menu-toggle"
                    defaultChecked={
                      location.pathname.startsWith('/user_control') ||
                      location.pathname.startsWith('/registration_by_admin') ||
                      location.pathname.startsWith('/map_layer_list')
                    }
                  />
                  <label htmlFor="administrative-menu" className="menu-toggle-btn nav-link sidebar-label">
                    <div className="d-flex align-items-center">
                      <FontAwesomeIcon icon={faUserCog} className="nav-icon" />
                      <p style={{ marginBottom: '0px', paddingLeft: '5px' }}>Administrative</p>
                    </div>
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className="menu-chevron"
                      style={{ fontSize: '0.8rem' }}
                    />
                  </label>

                  <ul className="nav nav-treeview">
                    {/* Registration By Admin - Admin Only */}
                    <li className={`nav-item ${isActive('/registration_by_admin') ? 'active-item' : ''}`}>
                      <Link to="/registration_by_admin" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                        <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                        <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Register By Admin</p>
                      </Link>
                    </li>

                    {/* User Control Panel - Admin Only */}
                    <li className={`nav-item ${isActive('/user_control') ? 'active-item' : ''}`}>
                      <Link to="/user_control" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                        <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                        <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>User Control Panel</p>
                      </Link>
                    </li>

                    {/* Map Layer List - Admin Only */}
                    <li className={`nav-item ${isActive('/map_layer_list') ? 'active-item' : ''}`}>
                      <Link to="/map_layer_list" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                        <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                        <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Map Layer List</p>
                      </Link>
                    </li>
                  </ul>
                </li>
              )}

              {/* Entry Section - Role-Based Access */}
              {(isAdmin || isMod || isFocalPoint) && (
                <li className="nav-item">
                  <input
                    type="checkbox"
                    id="entry-menu"
                    className="menu-toggle"
                    defaultChecked={
                      location.pathname.startsWith('/entry-organization') ||
                      location.pathname.startsWith('/entry-technical-committee') ||
                      location.pathname.startsWith('/entry-executive-committee') ||
                      location.pathname.startsWith('/entry-focal-person') ||
                      location.pathname.startsWith('/entry-gallery') ||
                      location.pathname.startsWith('/entry-metadata') ||
                      location.pathname.startsWith('/entry-data-viewer')
                    }
                  />
                  <label htmlFor="entry-menu" className="menu-toggle-btn nav-link sidebar-label">
                    <div className="d-flex align-items-center">
                      <FontAwesomeIcon icon={faPenAlt} className="nav-icon" />
                      <p style={{ marginBottom: '0px', paddingLeft: '5px' }}>Entry</p>
                    </div>
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className="menu-chevron"
                      style={{ fontSize: '0.8rem' }}
                    />
                  </label>

                  <ul className="nav nav-treeview">
                    {/* Organization - Admin Only */}
                    {isAdmin && (
                      <li className={`nav-item ${isActive('/entry-organization') ? 'active-item' : ''}`}>
                        <Link to="/entry-organization" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                          <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                          <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Organization</p>
                        </Link>
                      </li>
                    )}

                    {/* Technical Committee - Admin Only */}
                    {isAdmin && (
                      <li className={`nav-item ${isActive('/entry-technical-committee') ? 'active-item' : ''}`}>
                        <Link to="/entry-technical-committee" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                          <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                          <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Technical Committee</p>
                        </Link>
                      </li>
                    )}

                    {/* Executive Committee - Admin Only */}
                    {isAdmin && (
                      <li className={`nav-item ${isActive('/entry-executive-committee') ? 'active-item' : ''}`}>
                        <Link to="/entry-executive-committee" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                          <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                          <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Executive Committee</p>
                        </Link>
                      </li>
                    )}

                    {/* Focal Person - Admin, Mod, FP */}
                    {(isAdmin || isMod) && (
                      <li className={`nav-item ${isActive('/entry-focal-person') ? 'active-item' : ''}`}>
                        <Link to="/entry-focal-person" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                          <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                          <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Focal Person</p>
                        </Link>
                      </li>
                    )}

                    {/* Gallery - Admin Only */}
                    {isAdmin && (
                      <li className={`nav-item ${isActive('/entry-gallery') ? 'active-item' : ''}`}>
                        <Link to="/entry-gallery" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                          <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                          <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Gallery</p>
                        </Link>
                      </li>
                    )}

                    {/* Metadata - Admin and Mod */}
                    {(isAdmin || isMod) && (
                      <li className={`nav-item ${isActive('/entry-metadata') ? 'active-item' : ''}`}>
                        <Link to="/entry-metadata" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                          <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                          <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Metadata</p>
                        </Link>
                      </li>
                    )}

                    {/* Data Viewer - Admin, Mod, FP */}
                    {(isAdmin || isMod || isFocalPoint) && (
                      <li className={`nav-item ${isActive('/entry-data-viewer') ? 'active-item' : ''}`}>
                        <Link to="/entry-data-viewer" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                          <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                          <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Data Viewer</p>
                        </Link>
                      </li>
                    )}
                  </ul>
                </li>
              )}

              {/* Geocode Management Section - Admin Only */}
              {isAdmin && (
                <li className="nav-item">
                  <input
                    type="checkbox"
                    id="geocode-menu"
                    className="menu-toggle"
                    defaultChecked={
                      location.pathname.startsWith('/geocode-management') ||
                      location.pathname.startsWith('/geocode-home') ||
                      location.pathname.startsWith('/geocode-add-new') ||
                      location.pathname.startsWith('/geocode-correction') ||
                      location.pathname.startsWith('/geocode-reports')
                    }
                  />
                  <label htmlFor="geocode-menu" className="menu-toggle-btn nav-link sidebar-label">
                    <div className="d-flex align-items-center">
                      <FontAwesomeIcon icon={faChartBar} className="nav-icon" />
                      <p style={{ marginBottom: '0px', paddingLeft: '5px' }}>Geocode Map</p>
                    </div>
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className="menu-chevron"
                      style={{ fontSize: '0.8rem' }}
                    />
                  </label>

                  <ul className="nav nav-treeview">

                    <li className={`nav-item ${isActive('/geocode-add-new') ? 'active-item' : ''}`}>
                      <Link to="/geocode-add-new" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                        <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                        <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Add New Geocode</p>
                      </Link>
                    </li>

                    <li className={`nav-item ${isActive('/geocode-correction') ? 'active-item' : ''}`}>
                      <Link to="/geocode-correction" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                        <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                        <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Geocode Correction</p>
                      </Link>
                    </li>

                    <li className={`nav-item ${isActive('/geocode-reports') ? 'active-item' : ''}`}>
                      <Link to="/geocode-reports" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                        <FontAwesomeIcon icon={faChevronCircleRight} className="nav-icon far" />
                        <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Geocode Reports</p>
                      </Link>
                    </li>
                  </ul>
                </li>
              )}

              {/* Auth Links */}
              {isAuthenticated ? (
                <li className="nav-item">
                  <Link to="/logout" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                    <FontAwesomeIcon icon={faSignOutAlt} className="nav-icon" />
                    <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Logout</p>
                  </Link>
                </li>
              ) : (
                <li className="nav-item">
                  <Link to="/login" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                    <FontAwesomeIcon icon={faSignOutAlt} className="nav-icon" />
                    <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Login</p>
                  </Link>
                </li>
              )}

              {/* Help Link */}
              <li className="nav-item">
                <a target="_blank" rel="noopener noreferrer" href="#" className="nav-link sidebar-label d-flex align-items-center" onClick={closeMobileMenu}>
                  <FontAwesomeIcon icon={faInfoCircle} className="nav-icon icon-1p25" />
                  <p style={{ marginBottom: '3px', paddingLeft: '5px' }}>Help</p>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
}