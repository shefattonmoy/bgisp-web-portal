// src/pages/bgisp/OrganizationViewDetails.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBuilding,
  faInfoCircle,
  faMap,
  faFileAlt,
  faArrowLeft,
  faGlobe,
  faDatabase,
  faConciergeBell,
} from "@fortawesome/free-solid-svg-icons";
import "react-tabs/style/react-tabs.css";

import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";

import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";
import OrganizationMetaTab from "./OrganizationMetaTab";
import OrganizationDataTab from "./OrganizationDataTab";

const OrganizationViewDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    document.title = "Organization Details";
  }, []);

  const [brandText, setBrandText] = useState("Bangladesh GIS Platform");
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabIndex, setTabIndex] = useState(0);

  const { language, toggleLanguage, t, translations } = useTranslations();

  // Tab name to index mapping
  const tabMapping = {
    'about': 0,
    'data': 1,
    'map': 2,
    'metadata': 3,
    'service': 4
  };

  // Index to tab name mapping
  const indexToTabName = {
    0: 'about',
    1: 'data',
    2: 'map',
    3: 'metadata',
    4: 'service'
  };

  // Check for tab parameter on component mount and when URL changes
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabMapping[tabParam] !== undefined) {
      setTabIndex(tabMapping[tabParam]);
    }
  }, [searchParams]);

  // Handle tab change and update URL
  const handleTabSelect = (index) => {
    setTabIndex(index);
    const tabName = indexToTabName[index];
    if (tabName) {
      setSearchParams({ tab: tabName });
    }
  };

  useEffect(() => {
    const fetchOrganizationDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const langParam = language === "BN" ? "bn" : "en";
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/get_member_organizations/${id}/?lang=${langParam}`,
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setOrganization(data);
      } catch (error) {
        console.error("Error fetching organization details:", error);
        setError(t.errorLoading || "Failed to load organization details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrganizationDetails();
    }
  }, [id, language]);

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

  const handleWebsiteClick = () => {
    if (organization?.website_url) {
      let url = organization.website_url.trim();
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        url = "https://" + url;
      }
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="organization-details-page">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      <div className="organization-main-content pb-2">
        <div className="container organization-container">
          <div className="details-header">
            <h1 className="page-title">Organization Details</h1>
          </div>

          {error ? (
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <h3>{error}</h3>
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
              <p>Loading organization details...</p>
            </div>
          ) : organization ? (
            <div className="organization-details-content">
              <div className="organization-header">
                <div className="org-logo-large">
                  {organization.image_path ? (
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${organization.image_path}`}
                      alt={organization.org_name}
                      onError={(e) => {
                        e.target.src =
                          "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=200&fit=crop";
                      }}
                    />
                  ) : (
                    <FontAwesomeIcon icon={faBuilding} />
                  )}
                </div>
                <div className="org-title-info">
                  <div className="org-title-header">
                    <div className="org-title-text">
                      <h2>{organization.org_name}</h2>
                      <p className="org-short">{organization.org_short}</p>
                    </div>
                    <button
                      className="back-btn-top-right"
                      onClick={() => navigate('/organization')}
                    >
                      <FontAwesomeIcon icon={faArrowLeft} /> Back
                    </button>
                  </div>
                </div>
              </div>

              <Tabs
                selectedIndex={tabIndex}
                onSelect={handleTabSelect}
                className="organization-tabs"
              >
                <TabList className="react-tabs__tab-list">
                  <Tab className="react-tabs__tab">
                    <FontAwesomeIcon icon={faInfoCircle} /> About
                  </Tab>
                  <Tab className="react-tabs__tab">
                    <FontAwesomeIcon icon={faDatabase} /> Data
                  </Tab>
                  <Tab className="react-tabs__tab">
                    <FontAwesomeIcon icon={faMap} /> Map
                  </Tab>
                  <Tab className="react-tabs__tab">
                    <FontAwesomeIcon icon={faFileAlt} /> Metadata
                  </Tab>
                  <Tab className="react-tabs__tab">
                    <FontAwesomeIcon icon={faConciergeBell} /> Service
                  </Tab>
                </TabList>

                {/* About Tab */}
                <TabPanel className="react-tabs__tab-panel">
                  <div className="tab-content about-tab">
                    <div className="info-section">
                      <h3>Description</h3>
                      <p>
                        {organization.description || "No description available"}
                      </p>
                    </div>

                    {organization.website_url && (
                      <div className="info-section">
                        <h3>Website</h3>
                        <div
                          className="contact-item clickable"
                          onClick={handleWebsiteClick}
                        >
                          <FontAwesomeIcon icon={faGlobe} />
                          <span>{organization.website_url}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </TabPanel>

                {/* Data Tab */}
                <TabPanel className="react-tabs__tab-panel">
                  <div className="tab-content data-tab">
                    <h3>Categorized by Thematic Area</h3>
                    <OrganizationDataTab />
                  </div>
                </TabPanel>

                {/* Map Tab */}
                <TabPanel className="react-tabs__tab-panel">
                  <div className="tab-content map-tab">
                    <h3>Map View</h3>
                    <div className="map-placeholder">
                      <FontAwesomeIcon icon={faMap} size="3x" />
                      <p>Map integration coming soon...</p>
                      <p className="text-muted">
                        Location data for {organization.org_name} will be
                        displayed here.
                      </p>
                    </div>
                  </div>
                </TabPanel>

                {/* Metadata Tab */}
                <TabPanel className="react-tabs__tab-panel">
                  <div className="tab-content data-tab">
                      <h3>Categorized by Thematic Area</h3>
                    <OrganizationMetaTab />
                  </div>
                </TabPanel>

                {/* Service Tab */}
                <TabPanel className="react-tabs__tab-panel">
                  <div className="tab-content service-tab">
                    <h3>Services</h3>
                    <div className="service-placeholder">
                      <FontAwesomeIcon icon={faConciergeBell} size="3x" />
                      <p>Service information will be available soon.</p>
                      <p className="text-muted">
                        This section will display services provided by{" "}
                        {organization.org_name}.
                      </p>
                    </div>
                  </div>
                </TabPanel>
              </Tabs>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🏢</div>
              <h3>Organization not found</h3>
              <button className="retry-btn" onClick={() => navigate(-1)}>
                Go Back
              </button>
            </div>
          )}
        </div>
      </div>

      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      <style>
        {`
          .organization-details-page {
            min-height: 100vh;
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            display: flex;
            flex-direction: column;
          }

          .organization-main-content {
            flex: 1;
            padding: 0;
          }

          .organization-container {
            padding: 30px 20px;
            max-width: 1200px;
            min-height: auto;
          }

          .details-header {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            margin-bottom: 30px;
            flex-wrap: wrap;
            gap: 15px;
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

          .organization-header {
            display: flex;
            align-items: center;
            gap: 25px;
            margin-bottom: 30px;
            padding: 20px;
            background: white;
            border-radius: 16px;
            box-shadow: 0 2px 15px rgba(0,0,0,0.06);
            border: 1px solid #e1e5e9;
          }

          .org-logo-large {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            overflow: hidden;
            background: transparent;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 2.5rem;
            flex-shrink: 0;
          }

          .org-logo-large img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .org-title-info {
            flex: 1;
          }

          .org-title-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 20px;
          }

          .org-title-text {
            flex: 1;
          }

          .org-title-text h2 {
            font-size: 1.4rem;
            color: #2c3e50;
            margin: 0 0 6px 0;
            font-weight: 600;
          }

          .org-short {
            font-size: 0.9rem;
            color: #7f8c8d;
            margin: 0;
          }

          .back-btn-top-right {
            background: #6c757d;
            color: white;
            border: none;
            padding: 8px 18px;
            border-radius: 20px;
            font-size: 0.85rem;
            cursor: pointer;
            transition: all 0.2s ease;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            white-space: nowrap;
            flex-shrink: 0;
          }

          .back-btn-top-right:hover {
            background: #5a6268;
            transform: translateY(-2px);
            box-shadow: 0 4px 10px rgba(108, 117, 125, 0.3);
          }

          .organization-tabs {
            background: white;
            border-radius: 16px;
            box-shadow: 0 2px 15px rgba(0,0,0,0.06);
            border: 1px solid #e1e5e9;
            overflow: hidden;
          }

          .react-tabs__tab-list {
            display: flex;
            flex-wrap: wrap;
            margin: 0;
            padding: 0;
            background: #f8f9fa;
            border-bottom: 1px solid #e1e5e9;
            list-style: none;
          }

          .react-tabs__tab {
            padding: 15px 25px;
            cursor: pointer;
            font-weight: 500;
            color: #5a6c7d;
            transition: all 0.2s ease;
            border: none;
            border-bottom: 3px solid transparent;
            margin: 0;
            display: inline-flex;
            align-items: center;
            gap: 8px;
          }

          .react-tabs__tab:hover {
            background: #e9ecef;
            color: #3498db;
          }

          .react-tabs__tab--selected {
            background: white;
            color: #3498db;
            border-bottom: 3px solid #3498db;
          }

          .react-tabs__tab-panel {
            padding: 30px;
          }

          .tab-content h3 {
            color: #2c3e50;
            font-size: 1.3rem;
            margin-bottom: 25px;
            position: relative;
            padding-left: 15px;
          }

          .tab-content h3:before {
            content: '';
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 4px;
            height: 20px;
            background: #3498db;
            border-radius: 2px;
          }

          .info-section {
            margin-bottom: 30px;
          }

          .info-section h3 {
            color: #2c3e50;
            font-size: 1.3rem;
            margin-bottom: 15px;
            position: relative;
            padding-left: 15px;
          }

          .info-section h3:before {
            content: '';
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 4px;
            height: 20px;
            background: #3498db;
            border-radius: 2px;
          }

          .contact-item {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px 15px;
            background: #f8f9fa;
            border-radius: 8px;
            color: #5a6c7d;
            max-width: 400px;
          }

          .contact-item.clickable {
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .contact-item.clickable:hover {
            background: #e9ecef;
            color: #3498db;
          }

          .contact-item svg {
            color: #3498db;
            width: 16px;
          }

          .map-placeholder,
          .service-placeholder {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 300px;
            background: #f8f9fa;
            border-radius: 12px;
            color: #95a5a6;
            padding: 40px;
            text-align: center;
          }

          .map-placeholder svg,
          .service-placeholder svg {
            margin-bottom: 15px;
            color: #3498db;
          }

          /* Data Tab Styles */
          .data-tab h3 {
            color: #2c3e50;
            font-size: 1.3rem;
            margin-bottom: 25px;
            position: relative;
            padding-left: 15px;
          }

          .data-tab h3:before {
            content: '';
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 4px;
            height: 20px;
            background: #3498db;
            border-radius: 2px;
          }

          /* Metadata Tab Styles */
          .metadata-header-section {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            margin-bottom: 30px;
            flex-wrap: wrap;
            gap: 20px;
          }

          .metadata-header-left h4 {
            margin: 0;
            font-size: 1.5rem;
            font-weight: 700;
            color: #667eea;
          }

          /* Shared Grid Styles for Data and Metadata Tabs */
          .metadata-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 30px;
            margin-top: 20px;
          }

          .metadata-card {
            position: relative;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            animation: cardFadeInUp 0.6s ease-out backwards;
            box-shadow: 0 10px 30px rgba(0,0,0,0.05);
            border: 1px solid #e1e5e9;
          }

          .metadata-card:hover {
            transform: translateY(-8px) scale(1.02);
            box-shadow: 0 20px 40px rgba(52, 152, 219, 0.15);
          }

          .thematic-card {
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            border: 2px solid transparent;
          }

          .clickable-card {
            cursor: pointer;
          }

          .clickable-card:hover {
            transform: translateY(-10px) scale(1.03);
            box-shadow: 0 25px 50px rgba(106, 17, 203, 0.15);
            border-color: #667eea;
          }

          .disabled-card {
            cursor: default;
            opacity: 0.7;
          }

          .disabled-card:hover {
            transform: translateY(-5px) scale(1.01);
            box-shadow: 0 10px 25px rgba(0,0,0,0.08);
            border-color: #ddd;
          }

          .metadata-card-glow {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 3px;
            background: linear-gradient(90deg, #667eea, #764ba2, #f093fb, #667eea);
            background-size: 300% 100%;
            animation: gradientShift 3s ease infinite;
            opacity: 0;
            transition: opacity 0.3s ease;
          }

          .disabled-card .metadata-card-glow {
            background: linear-gradient(90deg, #bdc3c7, #95a5a6, #bdc3c7);
          }

          .metadata-card:hover .metadata-card-glow {
            opacity: 1;
          }

          @keyframes gradientShift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }

          @keyframes cardFadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .metadata-card-body-flex {
            padding: 25px;
            display: flex;
            align-items: center;
            gap: 20px;
          }

          .metadata-icon-wrapper {
            width: 55px;
            height: 55px;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            transition: all 0.3s ease;
          }

          .thematic-icon-wrapper {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            transition: all 0.4s ease;
          }

          .clickable-card:hover .thematic-icon-wrapper {
            transform: rotateY(180deg) scale(1.1);
            box-shadow: 0 0 20px rgba(102, 126, 234, 0.4);
          }

          .zero-count-icon {
            background: linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%) !important;
          }

          .metadata-icon {
            font-size: 1.6rem;
            color: white;
            transition: all 0.3s ease;
          }

          .metadata-info-flex {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
          }

          .metadata-title {
            margin: 0;
            font-size: 1.15rem;
            font-weight: 700;
            color: #2c3e50;
            line-height: 1.3;
            flex: 1;
          }

          .thematic-title {
            color: #2c3e50;
            font-weight: 600;
            transition: color 0.3s ease;
          }

          .clickable-card:hover .thematic-title {
            color: #667eea;
          }

          .metadata-count-badge {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
            border-radius: 12px;
            padding: 8px 14px;
            min-width: 65px;
            transition: all 0.3s ease;
            flex-shrink: 0;
          }

          .clickable-card:hover .metadata-count-badge {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }

          .zero-count-badge {
            background: linear-gradient(135deg, rgba(189, 195, 199, 0.1) 0%, rgba(149, 165, 166, 0.1) 100%) !important;
          }

          .count-number {
            font-size: 1.6rem;
            font-weight: 700;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            line-height: 1;
            transition: all 0.3s ease;
          }

          .clickable-card:hover .count-number {
            -webkit-text-fill-color: white;
          }

          .zero-count-text {
            background: linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%) !important;
            -webkit-background-clip: text !important;
            -webkit-text-fill-color: transparent !important;
            background-clip: text !important;
          }

          .count-label {
            font-size: 0.65rem;
            font-weight: 600;
            color: #667eea;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-top: 3px;
            transition: all 0.3s ease;
          }

          .clickable-card:hover .count-label {
            color: rgba(255, 255, 255, 0.9);
          }

          .zero-count-label {
            color: #95a5a6 !important;
          }

          .metadata-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 400px;
            background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
            border-radius: 20px;
            padding: 40px;
          }

          .metadata-loading .loading-spinner-small {
            width: 50px;
            height: 50px;
            border: 4px solid #f0f0f0;
            border-left: 4px solid #667eea;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 20px;
          }

          .metadata-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 400px;
            background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
            border-radius: 20px;
            padding: 40px;
            text-align: center;
          }

          .empty-animation {
            animation: float 3s ease-in-out infinite;
            margin-bottom: 20px;
          }

          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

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

          .loading-spinner-small {
            width: 40px;
            height: 40px;
            border: 3px solid #f0f0f0;
            border-left: 3px solid #3498db;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 15px;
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

          .text-muted {
            color: #95a5a6;
            font-size: 0.9rem;
            max-width: 500px;
            margin: 10px auto 0;
          }

          .me-2 {
            margin-right: 8px;
          }

          @media (max-width: 768px) {
            .details-header {
              flex-direction: column;
              align-items: flex-start;
            }

            .organization-header {
              flex-direction: column;
              text-align: center;
            }

            .org-title-header {
              flex-direction: column;
              align-items: center;
              text-align: center;
            }

            .org-title-text h2 {
              font-size: 1.2rem;
            }

            .org-short {
              font-size: 0.85rem;
            }

            .back-btn-top-right {
              margin-top: 10px;
            }

            .react-tabs__tab {
              padding: 12px 15px;
              font-size: 0.9rem;
            }

            .react-tabs__tab-panel {
              padding: 20px;
            }

            .react-tabs__tab-list {
              flex-direction: column;
            }

            .react-tabs__tab {
              width: 100%;
              justify-content: center;
            }

            .metadata-grid {
              grid-template-columns: 1fr;
              gap: 15px;
            }

            .metadata-card-body-flex {
              padding: 20px;
              gap: 15px;
            }

            .metadata-icon-wrapper {
              width: 45px;
              height: 45px;
            }

            .metadata-icon {
              font-size: 1.3rem;
            }

            .metadata-title {
              font-size: 1rem;
            }

            .metadata-count-badge {
              padding: 6px 10px;
              min-width: 55px;
            }

            .count-number {
              font-size: 1.3rem;
            }
          }

          @media (max-width: 576px) {
            .metadata-card-body-flex {
              flex-direction: column;
              text-align: center;
              gap: 12px;
            }

            .metadata-info-flex {
              flex-direction: column;
              text-align: center;
              gap: 10px;
            }

            .metadata-title {
              font-size: 1rem;
            }
          }
        `}
      </style>
    </div>
  );
};

export default OrganizationViewDetails;