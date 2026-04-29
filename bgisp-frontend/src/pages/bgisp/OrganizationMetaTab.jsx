// src/pages/bgisp/OrganizationMetaTab.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFolderOpen,
  faGraduationCap,
  faAppleAlt,
  faMoneyBillWave,
  faHeartbeat,
  faSeedling,
  faCar,
  faLaptopCode,
  faHandsHelping,
  faUniversity,
  faLeaf,
  faChartLine,
  faStore,
  faFolder,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslations } from "../../components/useTranslations";

const OrganizationMetaTab = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useTranslations();
  
  const [thematicAreas, setThematicAreas] = useState([]);
  const [metadataLoading, setMetadataLoading] = useState(false);

  useEffect(() => {
    document.title = "Organization Metadata";
  }, []);

  const fetchThematicAreasWithMetadata = async () => {
    try {
      setMetadataLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/get_member_organizations/${id}/thematic-areas-metadata/`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.thematic_areas) {
        // Use API data directly - backend already filters by is_active=True
        setThematicAreas(result.thematic_areas);
      } else {
        setThematicAreas([]);
      }
    } catch (error) {
      console.error("Error fetching thematic areas with metadata:", error);
      setThematicAreas([]);
    } finally {
      setMetadataLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchThematicAreasWithMetadata();
    }
  }, [id]);

  // Navigate to filtered metadata page when clicking on thematic area title
  const handleThematicAreaClick = (thematicAreaId, thematicAreaName, metadataCount) => {
    if (thematicAreaId && metadataCount > 0) {
      navigate(`/metadata?organization_id=${id}&thematic_area_id=${thematicAreaId}&thematic_area_name=${encodeURIComponent(thematicAreaName)}`);
    }
  };

  // Dynamic icon mapping based on thematic area name
  const getThematicAreaIcon = (thematicAreaName) => {
    const iconMapping = {
      'Education': faGraduationCap,
      'Nutrition': faAppleAlt,
      'Finance': faMoneyBillWave,
      'Health': faHeartbeat,
      'Agriculture': faSeedling,
      'Transport': faCar,
      'Technology': faLaptopCode,
      'Society': faHandsHelping,
      'Local Government': faUniversity,
      'Environment': faLeaf,
      'Economy': faChartLine,
      'Business': faStore,
    };

    return iconMapping[thematicAreaName] || faFolder;
  };

  // Get color based on thematic area name for circle gradient
  const getCircleColor = (thematicAreaName) => {
    const colors = {
      'Education': { primary: '#6366f1', secondary: '#8b5cf6', light: '#eef2ff' },
      'Nutrition': { primary: '#f59e0b', secondary: '#f97316', light: '#ffedd5' },
      'Finance': { primary: '#10b981', secondary: '#059669', light: '#ecfdf5' },
      'Health': { primary: '#ef4444', secondary: '#dc2626', light: '#fef2f2' },
      'Agriculture': { primary: '#84cc16', secondary: '#65a30d', light: '#f7fee7' },
      'Transport': { primary: '#3b82f6', secondary: '#2563eb', light: '#eff6ff' },
      'Technology': { primary: '#8b5cf6', secondary: '#7c3aed', light: '#f5f3ff' },
      'Society': { primary: '#ec4899', secondary: '#db2777', light: '#fdf2f8' },
      'Local Government': { primary: '#14b8a6', secondary: '#0d9488', light: '#f0fdfa' },
      'Environment': { primary: '#22c55e', secondary: '#16a34a', light: '#f0fdf4' },
      'Economy': { primary: '#06b6d4', secondary: '#0891b2', light: '#ecfeff' },
      'Business': { primary: '#f43f5e', secondary: '#e11d48', light: '#fff1f2' },
    };
    return colors[thematicAreaName] || { primary: '#64748b', secondary: '#475569', light: '#f1f5f9' };
  };

  // Split array into rows of 5
  const chunkArray = (arr, size) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  };

  const rows = chunkArray(thematicAreas, 5);

  return (
    <div className="organization-metadata-page">
      <div className="tab-content">
        {metadataLoading ? (
          <div className="metadata-loading">
            <div className="loading-spinner-small"></div>
            <p>Loading metadata categories...</p>
          </div>
        ) : thematicAreas.length > 0 ? (
          <div className="circle-metadata-container">
            {rows.map((row, rowIndex) => (
              <div key={rowIndex} className="circle-row" style={{ animationDelay: `${rowIndex * 0.1}s` }}>
                {row.map((thematicArea, index) => {
                  const hasRecords = thematicArea.metadata_count > 0;
                  const colors = getCircleColor(thematicArea.thematic_area_name);
                  const areaName = language === "BN" && thematicArea.thematic_area_name_bn
                    ? thematicArea.thematic_area_name_bn
                    : thematicArea.thematic_area_name;
                  const shortName = areaName.length > 12 ? areaName.substring(0, 10) + '...' : areaName;
                  
                  return (
                    <div
                      key={thematicArea.thematic_area_id || `area-${rowIndex}-${index}`}
                      className={`circle-card ${hasRecords ? 'clickable-circle' : 'disabled-circle'}`}
                      style={{ 
                        animationDelay: `${(rowIndex * 5 + index) * 0.06}s`,
                        '--circle-primary': colors.primary,
                        '--circle-secondary': colors.secondary,
                        '--circle-light': colors.light,
                      }}
                      onClick={() => handleThematicAreaClick(
                        thematicArea.thematic_area_id,
                        thematicArea.thematic_area_name,
                        thematicArea.metadata_count
                      )}
                      title={
                        hasRecords
                          ? `View ${thematicArea.metadata_count} ${thematicArea.thematic_area_name} metadata records`
                          : `No metadata records for ${thematicArea.thematic_area_name}`
                      }
                    >
                      {/* Animated outer ring */}
                      <div className="circle-pulse-ring"></div>
                      
                      {/* Circular icon container */}
                      <div className={`circle-icon-container ${hasRecords ? '' : 'zero-count-circle'}`}>
                        <div className="circle-gradient-bg"></div>
                        <div className="circle-icon-inner">
                          <FontAwesomeIcon
                            icon={getThematicAreaIcon(thematicArea.thematic_area_name)}
                            className="circle-icon"
                          />
                        </div>
                        {/* Count badge on circle */}
                        {hasRecords ? (
                          <div className="circle-count-badge">
                            <span className="circle-count-number">{thematicArea.metadata_count}</span>
                          </div>
                        ) : (
                          <div className="circle-zero-badge">
                            <span className="circle-zero-number">0</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Title */}
                      <h4 className="circle-title">
                        {shortName}
                      </h4>
                      
                      {/* Records text */}
                      <div className="circle-records-text">
                        {hasRecords ? (
                          <span className="records-available">
                            {thematicArea.metadata_count} {thematicArea.metadata_count === 1 ? 'Record' : 'Records'}
                          </span>
                        ) : (
                          <span className="records-unavailable">No Records</span>
                        )}
                      </div>
                    </div>
                  );
                })}
                {/* Fill empty slots to maintain 5 per row */}
                {row.length < 5 && [...Array(5 - row.length)].map((_, i) => (
                  <div key={`empty-${rowIndex}-${i}`} className="circle-card-placeholder"></div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="metadata-empty">
            <div className="empty-animation">
              <FontAwesomeIcon icon={faFolderOpen} size="3x" />
            </div>
            <h4>No Metadata Available</h4>
            <p>This organization hasn't contributed any metadata records yet.</p>
          </div>
        )}
      </div>

      {/* Modern Circular Card Styles */}
      <style jsx>{`
        .circle-metadata-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .circle-row {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 2rem;
          justify-items: center;
          align-items: start;
          animation: rowFadeIn 0.5s ease-out forwards;
          opacity: 0;
          transform: translateY(15px);
        }

        @keyframes rowFadeIn {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Circle Card Styles */
        .circle-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          width: 100%;
          max-width: 160px;
          padding: 1rem 0.5rem;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.34, 1.2, 0.64, 1);
          animation: cardAppear 0.4s ease-out forwards;
          opacity: 0;
          transform: scale(0.9);
        }

        @keyframes cardAppear {
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .circle-card.clickable-circle:hover {
          transform: translateY(-8px);
        }

        .circle-card.disabled-circle {
          cursor: not-allowed;
          opacity: 0.5;
          filter: grayscale(0.3);
        }

        /* Pulse Ring Animation */
        .circle-pulse-ring {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: transparent;
          pointer-events: none;
          z-index: 0;
        }

        .clickable-circle:hover .circle-pulse-ring {
          animation: pulseRing 1.2s ease-out infinite;
        }

        @keyframes pulseRing {
          0% {
            box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4);
            width: 120px;
            height: 120px;
            opacity: 1;
          }
          70% {
            box-shadow: 0 0 0 15px rgba(99, 102, 241, 0);
            width: 140px;
            height: 140px;
            opacity: 0.7;
          }
          100% {
            box-shadow: 0 0 0 0 rgba(99, 102, 241, 0);
            width: 160px;
            height: 160px;
            opacity: 0;
          }
        }

        /* Circular Icon Container */
        .circle-icon-container {
          position: relative;
          width: 110px;
          height: 110px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
          transition: all 0.3s ease;
        }

        .circle-gradient-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--circle-primary), var(--circle-secondary));
          opacity: 0.15;
          transition: opacity 0.3s ease, transform 0.3s ease;
        }

        .clickable-circle:hover .circle-gradient-bg {
          opacity: 0.25;
          transform: scale(1.02);
        }

        .circle-icon-inner {
          position: relative;
          width: 85px;
          height: 85px;
          border-radius: 50%;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
          border: 2px solid var(--circle-light);
        }

        .clickable-circle:hover .circle-icon-inner {
          transform: scale(1.05);
          box-shadow: 0 15px 30px rgba(0, 0, 0, 0.12);
          border-color: var(--circle-primary);
        }

        .circle-icon {
          font-size: 2.5rem;
          color: var(--circle-primary);
          transition: transform 0.3s ease;
        }

        .clickable-circle:hover .circle-icon {
          transform: scale(1.1);
        }

        /* Count Badge on Circle */
        .circle-count-badge {
          position: absolute;
          bottom: -5px;
          right: -5px;
          width: 38px;
          height: 38px;
          background: linear-gradient(135deg, var(--circle-primary), var(--circle-secondary));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          animation: bounceIn 0.5s ease-out;
          border: 2px solid white;
        }

        .circle-zero-badge {
          position: absolute;
          bottom: -5px;
          right: -5px;
          width: 38px;
          height: 38px;
          background: #e2e8f0;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          border: 2px solid white;
        }

        @keyframes bounceIn {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          60% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        .circle-count-number {
          font-size: 1rem;
          font-weight: 800;
          color: white;
        }

        .circle-zero-number {
          font-size: 0.9rem;
          font-weight: 700;
          color: #94a3b8;
        }

        /* Title */
        .circle-title {
          font-size: 0.95rem;
          font-weight: 600;
          margin: 0.5rem 0 0.25rem 0;
          color: #1e293b;
          text-align: center;
          transition: color 0.2s ease;
          letter-spacing: -0.2px;
        }

        .clickable-circle:hover .circle-title {
          color: var(--circle-primary);
        }

        /* Records Text */
        .circle-records-text {
          font-size: 0.7rem;
          font-weight: 500;
        }

        .records-available {
          color: var(--circle-primary);
          background: var(--circle-light);
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-size: 0.65rem;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .clickable-circle:hover .records-available {
          transform: scale(1.05);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
        }

        .records-unavailable {
          color: #94a3b8;
          background: #f1f5f9;
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-size: 0.65rem;
          font-weight: 500;
        }

        /* Placeholder for empty slots */
        .circle-card-placeholder {
          width: 100%;
          max-width: 160px;
          visibility: hidden;
        }

        /* Zero count circle styling */
        .zero-count-circle .circle-gradient-bg {
          opacity: 0.08;
        }
        
        .zero-count-circle .circle-icon-inner {
          border-color: #e2e8f0;
          background: #f8fafc;
        }
        
        .zero-count-circle .circle-icon {
          color: #94a3b8;
        }

        /* Metadata Loading */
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

        .loading-spinner-small {
          width: 40px;
          height: 40px;
          border: 3px solid #f0f0f0;
          border-left: 3px solid #667eea;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 15px;
        }

        /* Metadata Empty */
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

        /* Responsive */
        @media (max-width: 1024px) {
          .circle-row {
            gap: 1.5rem;
          }
          
          .circle-icon-container {
            width: 95px;
            height: 95px;
          }
          
          .circle-icon-inner {
            width: 72px;
            height: 72px;
          }
          
          .circle-icon {
            font-size: 2rem;
          }
          
          .circle-count-badge,
          .circle-zero-badge {
            width: 32px;
            height: 32px;
          }
          
          .circle-count-number,
          .circle-zero-number {
            font-size: 0.85rem;
          }
        }

        @media (max-width: 768px) {
          .circle-row {
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
          }
          
          .circle-card-placeholder {
            display: none;
          }
          
          .circle-icon-container {
            width: 80px;
            height: 80px;
          }
          
          .circle-icon-inner {
            width: 60px;
            height: 60px;
          }
          
          .circle-icon {
            font-size: 1.6rem;
          }
          
          .circle-title {
            font-size: 0.8rem;
          }
        }

        @media (max-width: 480px) {
          .circle-row {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default OrganizationMetaTab;