// src/pages/bgisp/Organization.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHome,
  faPhone,
  faBuilding,
  faSearch,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";

import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";

const Organization = () => {
  useEffect(() => {
    document.title = "Organization";
  }, []);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [brandText, setBrandText] = useState("Bangladesh GIS Platform");
  const [organizationData, setOrganizationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const navigate = useNavigate();

  // Use the translations hook
  const { language, toggleLanguage, t, translations } = useTranslations();

  // Search and filter functionality
  useEffect(() => {
    if (organizationData.length > 0) {
      const filtered = organizationData.filter(
        (org) =>
          org.org_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          org.org_short?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          org.description?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      setFilteredData(filtered);
    }
  }, [searchTerm, organizationData]);

  // Fetch organization data
  useEffect(() => {
    const fetchOrganizationData = async () => {
      try {
        setLoading(true);
        setError(null);

        const langParam = language === "BN" ? "bn" : "en";
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL
          }/api/get_member_organizations/?lang=${langParam}`,
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setOrganizationData(data);
        setFilteredData(data);
      } catch (error) {
        console.error("Error fetching organization data:", error);
        setError(t.errorLoading);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizationData();
  }, [language]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setBrandText("BGISP");
      } else {
        setBrandText("Bangladesh GIS Platform");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle short name click - open website URL
  const handleShortNameClick = (org, e) => {
    e.stopPropagation(); // Prevent triggering other events

    if (org.website_url) {
      let url = org.website_url.trim();
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        url = "https://" + url;
      }
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      alert(`No website available for ${org.org_short || org.org_name}`);
    }
  };

  // Handle view details button click - navigate to details page with ID
  const handleViewDetails = (org, e) => {
    e.stopPropagation(); // Prevent triggering the card click

    // Navigate to details page with organization ID
    navigate(`/organization/${org.id}`);
  };

  return (
    <div className="organization-page">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      {/* Main Content */}
      <div className="organization-main-content pb-2">
        <div className="container organization-container">
          {/* Page Title */}
          <div className="hero-content pt-5 my-2">
            <h1 className="hero-title mt-2 fw-bold">{t.organizationTitle}</h1>
          </div>

          {/* Controls Section with Search on Right */}
          <div className="organization-controls">
            <div className="controls-left">
              <span className="results-count">
                {t.showing} <strong>{filteredData.length}</strong>{" "}
                {t.organizations}
              </span>
            </div>
            <div className="controls-right">
              <div className="search-wrapper">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="search-icon-small"
                />
                <input
                  type="text"
                  placeholder="Search organizations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input-small"
                />
                {searchTerm && (
                  <button
                    className="clear-search-small"
                    onClick={() => setSearchTerm("")}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Organization Cards */}
          {error ? (
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <h3>{t.errorLoading}</h3>
              <button
                className="retry-btn"
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading organizations...</p>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏢</div>
              <h3>{t.noResults}</h3>
              <p>Try adjusting your search terms</p>
            </div>
          ) : (
            <div className="organization-grid">
              {filteredData.map((org) => (
                <div key={org.id} className="organization-card">
                  {/* Rounded Image on the left */}
                  <div className="card-image-section">
                    {org.image_path ? (
                      <img
                        src={`${import.meta.env.VITE_API_BASE_URL}${org.image_path}`}
                        alt={org.org_name}
                        className="org-image"
                        onError={(e) => {
                          e.target.src =
                            "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop";
                        }}
                      />
                    ) : (
                      <div className="image-placeholder">
                        <FontAwesomeIcon icon={faBuilding} />
                      </div>
                    )}
                  </div>

                  {/* Content on the right */}
                  <div className="card-content-section">
                    {/* Short name on the upper side - Clickable to open website */}
                    <div
                      className="org-short-name mt-2 border-bottom clickable"
                      onClick={(e) => handleShortNameClick(org, e)}
                      title={
                        org.website_url
                          ? "Click to visit website"
                          : "No website available"
                      }
                    >
                      {org.org_short ||
                        org.org_name.substring(0, 4).toUpperCase()}
                    </div>

                    {/* View Details on the lower side */}
                    <button
                      className="view-details-btn mb-2"
                      onClick={(e) => handleViewDetails(org, e)}
                    >
                      View Details{" "}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      {/* Enhanced CSS Styles */}
      <style>
        {`
          .organization-page {
            min-height: 100vh;
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            display: flex;
            flex-direction: column;
          }

          /* Hero Section */
          .organization-hero {
            background: linear-gradient(135deg, #5D9BCC 0%, #87CEEB 50%, #5D9BCC 100%);
            color: white;
            padding: 40px 0 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
            flex-shrink: 0;
          }

          .organization-hero::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="rgba(255,255,255,0.05)"><polygon points="0,0 100,0 100,100"/></svg>');
            background-size: cover;
          }

          .hero-content {
            position: relative;
            z-index: 2;
          }

          .hero-title {
            font-size: 2rem;
            font-weight: 600;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
          }

          .hero-subtitle {
            font-size: 1.1rem;
            opacity: 0.9;
            margin-bottom: 1.5rem;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
          }

          /* Main Content */
          .organization-main-content {
            flex: 1;
            padding: 0;
          }

          .organization-container {
            padding: 30px 20px;
            max-width: 1200px;
            min-height: auto;
          }

          /* Page Title Section */
          .page-title-section {
            margin-bottom: 20px;
          }

          .page-title {
            font-size: 1.8rem;
            font-weight: 700;
            color: #2c3e50;
            margin: 0;
            position: relative;
            display: inline-block;
          }

          .page-title:after {
            content: '';
            position: absolute;
            bottom: -8px;
            left: 0;
            width: 60px;
            height: 3px;
            background: linear-gradient(90deg, #3498db, #2980b9);
            border-radius: 2px;
          }

          /* Controls */
          .organization-controls {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            padding: 15px 20px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 2px 15px rgba(0,0,0,0.06);
            border: 1px solid #e1e5e9;
          }

          .controls-left {
            flex-shrink: 0;
          }

          .controls-right {
            flex-shrink: 0;
            width: 300px;
          }

          .results-count {
            font-size: 1rem;
            color: #5a6c7d;
            font-weight: 500;
          }

          /* Search in Controls */
          .search-wrapper {
            position: relative;
            width: 100%;
          }

          .search-icon-small {
            position: absolute;
            left: 12px;
            top: 50%;
            transform: translateY(-50%);
            color: #95a5a6;
            font-size: 0.9rem;
          }

          .search-input-small {
            width: 100%;
            padding: 10px 35px 10px 35px;
            border: 1px solid #e1e5e9;
            border-radius: 30px;
            font-size: 0.9rem;
            outline: none;
            transition: all 0.2s ease;
            background: #f8f9fa;
          }

          .search-input-small:focus {
            border-color: #3498db;
            box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
            background: white;
          }

          .clear-search-small {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            background: #e1e5e9;
            border: none;
            color: #5a6c7d;
            border-radius: 50%;
            width: 18px;
            height: 18px;
            cursor: pointer;
            font-size: 1rem;
            line-height: 1;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .clear-search-small:hover {
            background: #cbd0d6;
          }

          /* Organization Grid */
          .organization-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 20px;
          }

          /* Organization Card - Wider Layout */
          .organization-card {
            background: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.06);
            transition: all 0.2s ease;
            border: 1px solid #eaeef2;
            display: flex;
            height: 110px;
            width: 100%;
            max-width: 360px;
          }

          .organization-card:hover {
            box-shadow: 0 4px 12px rgba(52, 152, 219, 0.15);
            border-color: #3498db;
            transform: translateY(-2px);
          }

          /* Image Section - Left side with rounded image */
          .card-image-section {
            width: 110px;
            height: 110px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: white;
          }

          .org-image {
            width: 70px;
            height: 70px;
            object-fit: cover;
            border-radius: 50%; /* Rounded image */
            transition: all 0.2s ease;
            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
          }

          .organization-card:hover .org-image {
            transform: scale(1.05);
            box-shadow: 0 4px 10px rgba(52, 152, 219, 0.2);
          }

          .image-placeholder {
            width: 70px;
            height: 70px;
            background: linear-gradient(135deg, #3498db, #2980b9);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 1.8rem;
            border-radius: 50%; /* Rounded placeholder */
            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
          }

          /* Content Section - Right side */
          .card-content-section {
            flex: 1;
            padding: 15px 12px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-width: 0; /* Prevents text overflow */
          }

          /* Short name on the upper side - Clickable */
          .org-short-name {
            color: #2c3e50;
            font-size: 1rem;
            font-weight: 600;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            margin-bottom: 8px;
            cursor: pointer;
            transition: color 0.2s ease;
            display: flex;
            align-items: center;
          }

          .org-short-name.clickable:hover {
            color: #3498db;
          }

          .org-short-name .ms-2 {
            margin-left: 6px;
          }

          /* View Details on the lower side */
          .view-details-btn {
            background: transparent;
            color: #3498db;
            border: none;
            padding: 0;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s ease;
            font-size: 0.85rem;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            width: fit-content;
          }

          .view-details-btn:hover {
            color: #2980b9;
            gap: 8px;
          }

          .btn-icon {
            font-size: 0.75rem;
            transition: transform 0.2s ease;
          }

          .view-details-btn:hover .btn-icon {
            transform: translateX(3px);
          }

          /* Footer */
          .footer {
            border-top: 1px solid #e1e5e9;
            margin-top: auto;
          }

          .copyright, .developer {
            font-size: 0.9rem;
            opacity: 0.9;
          }

          /* States */
          .error-state, .loading-state, .empty-state {
            text-align: center;
            padding: 60px 20px;
            background: white;
            border-radius: 16px;
            box-shadow: 0 2px 15px rgba(0,0,0,0.06);
            margin: 20px 0;
          }

          .error-icon, .empty-icon {
            font-size: 3rem;
            margin-bottom: 15px;
          }

          .loading-spinner {
            width: 50px;
            height: 50px;
            border: 3px solid #f0f0f0;
            border-left: 3px solid #3498db;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .retry-btn {
            background: #3498db;
            color: white;
            border: none;
            padding: 10px 25px;
            border-radius: 20px;
            font-weight: 600;
            cursor: pointer;
            margin-top: 15px;
            transition: all 0.3s ease;
          }

          .retry-btn:hover {
            background: #2980b9;
            transform: translateY(-2px);
          }

          /* Responsive Design */
          @media (max-width: 768px) {
            .hero-title {
              font-size: 1.5rem;
              padding-top: 15px;
            }

            .hero-subtitle {
              font-size: 1rem;
            }

            .organization-grid {
              grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
              justify-content: center;
            }

            .organization-card {
              max-width: 100%;
              height: 100px;
            }

            .card-image-section {
              width: 100px;
              height: 100px;
            }

            .org-image, .image-placeholder {
              width: 60px;
              height: 60px;
              font-size: 1.5rem;
            }

            .organization-controls {
              flex-direction: column;
              gap: 15px;
              align-items: stretch;
            }

            .controls-right {
              width: 100%;
            }

            .page-title {
              font-size: 1.5rem;
            }

            .organization-container {
              padding: 20px 15px;
            }
          }

          @media (max-width: 480px) {
            .hero-title {
              font-size: 1.5rem;
              padding-top: 15px;
            }

            .hero-subtitle {
              font-size: 0.9rem;
            }

            .organization-grid {
              grid-template-columns: 1fr;
            }

            .organization-card {
              max-width: 100%;
            }

            .organization-container {
              padding: 15px 10px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Organization;
