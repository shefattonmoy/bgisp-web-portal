// src/pages/bgisp/OrganizationDataTab.jsx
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

const OrganizationDataTab = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useTranslations();
  
  const [thematicAreas, setThematicAreas] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);

  useEffect(() => {
    document.title = "Organization Data";
  }, []);

  const fetchThematicAreasWithData = async () => {
    try {
      setDataLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/get_member_organizations/${id}/thematic-areas-data/`,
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
      console.error("Error fetching thematic areas with data:", error);
      setThematicAreas([]);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchThematicAreasWithData();
    }
  }, [id]);

  // Navigate to DataViewer page with filtered parameters
  const handleThematicAreaClick = (thematicAreaId, thematicAreaName, dataCount) => {
    if (thematicAreaId && dataCount > 0) {
      navigate(`/data-viewer?organization_id=${id}&thematic_area_id=${thematicAreaId}&thematic_area_name=${encodeURIComponent(thematicAreaName)}`);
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

  return (
    <div className="data-tab-content">
      {dataLoading ? (
        <div className="data-loading">
          <div className="loading-spinner-small"></div>
          <p>Loading data categories...</p>
        </div>
      ) : thematicAreas.length > 0 ? (
        <div className="data-grid-circular">
          {thematicAreas.map((thematicArea, index) => (
            <div
              key={thematicArea.thematic_area_id || `area-${index}`}
              className={`data-circular-card ${
                thematicArea.data_count > 0
                  ? 'circular-clickable'
                  : 'circular-disabled'
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => handleThematicAreaClick(
                thematicArea.thematic_area_id,
                thematicArea.thematic_area_name,
                thematicArea.data_count
              )}
              title={
                thematicArea.data_count > 0
                  ? `View ${thematicArea.data_count} ${thematicArea.thematic_area_name} data records`
                  : `No data records for ${thematicArea.thematic_area_name}`
              }
            >
              {/* Outer Ring */}
              <div className={`circular-outer-ring ${
                thematicArea.data_count === 0 ? 'ring-inactive' : ''
              }`}>
                {/* Inner Circle */}
                <div className={`circular-inner-circle ${
                  thematicArea.data_count === 0 ? 'circle-inactive' : ''
                }`}>
                  {/* Icon Container */}
                  <div className={`circular-icon-container ${
                    thematicArea.data_count === 0 ? 'icon-inactive' : ''
                  }`}>
                    <FontAwesomeIcon
                      icon={getThematicAreaIcon(thematicArea.thematic_area_name)}
                      className="circular-icon"
                    />
                  </div>
                  
                  {/* Record Count Badge */}
                  <div className={`circular-count-badge ${
                    thematicArea.data_count === 0 ? 'badge-inactive' : ''
                  }`}>
                    <span className="circular-count-number">
                      {thematicArea.data_count}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Title Below Circle */}
              <h4 className={`circular-title ${
                thematicArea.data_count === 0 ? 'title-inactive' : ''
              }`}>
                {language === "BN" && thematicArea.thematic_area_name_bn
                  ? thematicArea.thematic_area_name_bn
                  : thematicArea.thematic_area_name}
              </h4>
              
              {/* Record Label */}
              <span className={`circular-record-label ${
                thematicArea.data_count === 0 ? 'label-inactive' : ''
              }`}>
                {thematicArea.data_count === 1 ? 'Record' : 'Records'}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="data-empty">
          <div className="empty-animation">
            <FontAwesomeIcon icon={faFolderOpen} size="3x" />
          </div>
          <h4>No Data Available</h4>
          <p>This organization hasn't contributed any data records yet.</p>
        </div>
      )}

      <style jsx>{`
        .data-tab-content {
          padding: 10px 0;
        }

        /* Circular Grid Layout */
        .data-grid-circular {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 30px;
          justify-items: center;
          align-items: start;
          margin-top: 20px;
        }

        /* Circular Card */
        .data-circular-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          position: relative;
          animation: circularFadeIn 0.6s ease-out backwards;
          transition: all 0.3s ease;
          cursor: default;
        }

        .circular-clickable {
          cursor: pointer;
        }

        .circular-clickable:hover {
          transform: translateY(-6px);
        }

        .circular-disabled {
          opacity: 0.5;
        }

        @keyframes circularFadeIn {
          from {
            opacity: 0;
            transform: scale(0.8) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        /* Outer Ring */
        .circular-outer-ring {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 3px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.25);
          position: relative;
        }

        .circular-clickable:hover .circular-outer-ring {
          transform: rotate(8deg) scale(1.05);
          box-shadow: 0 12px 30px rgba(102, 126, 234, 0.4);
          background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
        }

        .ring-inactive {
          background: linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%) !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
        }

        /* Inner Circle */
        .circular-inner-circle {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: white;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          position: relative;
          transition: all 0.3s ease;
        }

        .circular-clickable:hover .circular-inner-circle {
          background: #f8f9ff;
        }

        .circle-inactive {
          background: #f5f5f5 !important;
        }

        /* Icon Container */
        .circular-icon-container {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .circular-clickable:hover .circular-icon-container {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .icon-inactive {
          background: linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%) !important;
        }

        .circular-icon {
          font-size: 1.2rem;
          color: white;
        }

        /* Count Badge */
        .circular-count-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid white;
          box-shadow: 0 3px 10px rgba(245, 87, 108, 0.35);
          transition: all 0.3s ease;
        }

        .circular-clickable:hover .circular-count-badge {
          transform: scale(1.1) rotate(-8deg);
          box-shadow: 0 5px 15px rgba(245, 87, 108, 0.5);
        }

        .badge-inactive {
          background: linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%) !important;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
        }

        .circular-count-number {
          font-size: 0.85rem;
          font-weight: 700;
          color: white;
          line-height: 1;
        }

        /* Title Below Circle */
        .circular-title {
          margin: 0;
          font-size: 0.85rem;
          font-weight: 600;
          color: #2c3e50;
          text-align: center;
          line-height: 1.3;
          max-width: 120px;
          transition: color 0.3s ease;
        }

        .circular-clickable:hover .circular-title {
          color: #667eea;
        }

        .title-inactive {
          color: #95a5a6 !important;
        }

        /* Record Label */
        .circular-record-label {
          font-size: 0.7rem;
          font-weight: 500;
          color: #7f8c8d;
          letter-spacing: 0.8px;
        }

        .label-inactive {
          color: #bdc3c7 !important;
        }

        /* Loading State */
        .data-loading {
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

        /* Empty State */
        .data-empty {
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

        @media (max-width: 1200px) {
          .data-grid-circular {
            grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
            gap: 25px;
          }
        }

        @media (max-width: 768px) {
          .data-grid-circular {
            grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
            gap: 20px;
          }

          .circular-outer-ring {
            width: 100px;
            height: 100px;
          }

          .circular-icon-container {
            width: 32px;
            height: 32px;
          }

          .circular-icon {
            font-size: 1rem;
          }

          .circular-count-badge {
            width: 28px;
            height: 28px;
            top: -5px;
            right: -5px;
          }

          .circular-count-number {
            font-size: 0.75rem;
          }

          .circular-title {
            font-size: 0.78rem;
            max-width: 100px;
          }
        }

        @media (max-width: 480px) {
          .data-grid-circular {
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
          }

          .circular-outer-ring {
            width: 90px;
            height: 90px;
          }

          .circular-icon-container {
            width: 30px;
            height: 30px;
          }

          .circular-icon {
            font-size: 0.9rem;
          }

          .circular-count-badge {
            width: 24px;
            height: 24px;
            top: -4px;
            right: -4px;
          }

          .circular-count-number {
            font-size: 0.7rem;
          }

          .circular-title {
            font-size: 0.75rem;
            max-width: 80px;
          }
        }
      `}</style>
    </div>
  );
};

export default OrganizationDataTab;