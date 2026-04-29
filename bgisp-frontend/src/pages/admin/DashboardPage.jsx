// DashboardPage.jsx - Admin Dashboard Page
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBuilding,
  faCogs,
  faUserTie,
  faUsers,
  faArrowRight,
  faExclamationTriangle,
  faSync
} from "@fortawesome/free-solid-svg-icons";
import useAuthRedirect from "../../hooks/authRedirect";
import { useAuth } from "../../contexts/AuthContext";

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { checkTokenExpiration } = useAuth();

  // Redirect if user is not authenticated
  useAuthRedirect();

  useEffect(() => {
    document.title = "Dashboard";
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Check if token is valid
      if (!checkTokenExpiration()) {
        throw new Error("Authentication token has expired");
      }

      // Get token from localStorage
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/dashboard/counts/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 401) {
        // Token might be expired or invalid
        throw new Error("Authentication failed. Please login again.");
      }

      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }

      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      setError(error.message);
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (redirectUrl) => {
    navigate(redirectUrl);
  };

  return (
    <div className="container-fluid px-0" style={{ overflowX: "hidden" }}>
      {/* Custom CSS Styles */}
      <style>
        {`
        .dashboard-card {
          border-radius: 16px;
          overflow: hidden;
          border: none;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          position: relative;
          }
          
          .dashboard-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 5px;
            background: rgba(255, 255, 255, 0.3);
            transition: height 0.3s ease;
          }
          
          .dashboard-card:hover {
            transform: translateY(8px);
            box-shadow: 0 20px 40px rgba(0,0,0,0.15) !important;
          }
          
          .dashboard-card:hover::before {
            height: 6px;
          }
          
          .stat-icon {
            width: 50px;
            height: 50px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            transition: all 0.3s ease;
            background: rgba(255, 255, 255, 0.2);
          }
          
          .dashboard-card:hover .stat-icon {
            transform: scale(1.15) rotate(5deg);
          }
          
          .view-details-btn {
            border-radius: 20px;
            font-size: 0.85rem;
            padding: 0.4rem 1.2rem;
            transition: all 0.3s ease;
            background: rgba(255, 255, 255, 0.9);
            border: none;
            font-weight: 600;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
            position: relative;
            overflow: hidden;
          }
          
          .view-details-btn::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent);
            transition: left 0.7s ease;
          }
          
          .view-details-btn:hover {
            transform: translateX(5px);
            background: #fff;
            box-shadow: 0 6px 12px rgba(0,0,0,0.15);
          }
          
          .view-details-btn:hover::before {
            left: 100%;
          }
          
          .card-value {
            font-size: 2.5rem;
            font-weight: 800;
            margin-bottom: 1.2rem;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
            transition: all 0.3s ease;
          }
          
          .dashboard-card:hover .card-value {
            transform: scale(1.05);
          }
          
          .card-title {
            font-size: 1rem;
            font-weight: 600;
            letter-spacing: 0.5px;
            transition: all 0.3s ease;
          }
          
          .dashboard-card:hover .card-title {
            transform: translateY(-2px);
          }
          
          @media (max-width: 576px) {
            .card-value {
              font-size: 2rem;
            }
            
            .dashboard-card {
              margin-bottom: 1.5rem;
            }
            
            .stat-icon {
              width: 45px;
              height: 45px;
            }
          }
          
          @media (min-width: 1200px) {
            .card-value {
              font-size: 2.8rem;
            }
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          /* Pulse animation for cards during loading */
          .pulse {
            animation: pulse 2s infinite;
          }
          
          @keyframes pulse {
            0% { opacity: 0.9; }
            50% { opacity: 0.7; }
            100% { opacity: 0.9; }
          }
          
          .summary-card {
            border-radius: 16px;
            border: none;
            box-shadow: 0 8px 20px rgba(0,0,0,0.08);
            transition: all 0.4s ease;
          }
          
          .summary-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 12px 25px rgba(0,0,0,0.12);
          }
          
          .page-header {
            background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
            border-radius: 0 0 16px 16px;
            padding: 1.5rem 2rem;
            margin: 0 0 2rem 0;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
          }
        `}
      </style>

      <div className="page-header">
        <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center">
          <h1 className="h2 fw-bold text-dark mb-0">
            Dashboard Overview
          </h1>
        </div>
      </div>

      <div
        className="px-4"
        style={{
          overflowY: "auto",
          overflowX: "hidden",
          maxHeight: "calc(100vh - 180px)",
        }}
      >
        {/* Dashboard Cards */}
        <div className="row mx-0">
          {loading ? (
            <div className="col-12 text-center py-5">
              <p className="mt-3 text-muted">Loading dashboard data...</p>
            </div>
          ) : error ? (
            <div className="col-12 text-center py-5">
              <div className="alert alert-danger d-inline-flex align-items-center" role="alert">
                <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                Error loading dashboard: {error}
              </div>
              <button
                className="btn btn-primary mt-3 d-inline-flex align-items-center"
                onClick={fetchDashboardData}
              >
                <FontAwesomeIcon icon={faSync} className="me-2" />
                Try Again
              </button>
            </div>
          ) : dashboardData ? (
            <>
              {/* Member Organizations Card */}
              <div className="col-12 col-sm-6 col-lg-3 mb-4 px-2">
                <div
                  className="dashboard-card text-white h-100 shadow"
                  style={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  }}
                >
                  <div className="card-body position-relative p-4">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h5 className="card-title mb-0 text-light">
                        {dashboardData.member_organizations.title}
                      </h5>
                      <div className="stat-icon">
                        <FontAwesomeIcon icon={faBuilding} className="fs-5" />
                      </div>
                    </div>
                    <h2 className="card-value">
                      {dashboardData.member_organizations.count.toLocaleString()}
                    </h2>
                    <button
                      className="view-details-btn btn text-primary"
                      onClick={() =>
                        handleCardClick(
                          dashboardData.member_organizations.redirect_url
                        )
                      }
                    >
                      View Details <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Technical Committee Card */}
              <div className="col-12 col-sm-6 col-lg-3 mb-4 px-2">
                <div
                  className="dashboard-card text-white h-100 shadow"
                  style={{
                    background: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
                  }}
                >
                  <div className="card-body position-relative p-4">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h5 className="card-title mb-0 text-light">
                        {dashboardData.technical_committee.title}
                      </h5>
                      <div className="stat-icon">
                        <FontAwesomeIcon icon={faCogs} className="fs-5" />
                      </div>
                    </div>
                    <h2 className="card-value">
                      {dashboardData.technical_committee.count.toLocaleString()}
                    </h2>
                    <button
                      className="view-details-btn btn text-success"
                      onClick={() =>
                        handleCardClick(
                          dashboardData.technical_committee.redirect_url
                        )
                      }
                    >
                      View Details <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Executive Committee Card */}
              <div className="col-12 col-sm-6 col-lg-3 mb-4 px-2">
                <div
                  className="dashboard-card text-white h-100 shadow"
                  style={{
                    background: "linear-gradient(135deg, #ff8c00 0%, #ffcc00 100%)",
                  }}
                >
                  <div className="card-body position-relative p-4">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h5 className="card-title mb-0 text-light">
                        {dashboardData.executive_committee.title}
                      </h5>
                      <div className="stat-icon">
                        <FontAwesomeIcon icon={faUserTie} className="fs-5" />
                      </div>
                    </div>
                    <h2 className="card-value">
                      {dashboardData.executive_committee.count.toLocaleString()}
                    </h2>
                    <button
                      className="view-details-btn btn text-warning"
                      onClick={() =>
                        handleCardClick(
                          dashboardData.executive_committee.redirect_url
                        )
                      }
                    >
                      View Details <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Focal Persons Card */}
              <div className="col-12 col-sm-6 col-lg-3 mb-4 px-2">
                <div
                  className="dashboard-card text-white h-100 shadow"
                  style={{
                    background: "linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)",
                  }}
                >
                  <div className="card-body position-relative p-4">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h5 className="card-title mb-0 text-light">
                        {dashboardData.focal_persons.title}
                      </h5>
                      <div className="stat-icon">
                        <FontAwesomeIcon icon={faUsers} className="fs-5" />
                      </div>
                    </div>
                    <h2 className="card-value">
                      {dashboardData.focal_persons.count.toLocaleString()}
                    </h2>
                    <button
                      className="view-details-btn btn text-danger"
                      onClick={() =>
                        handleCardClick(
                          dashboardData.focal_persons.redirect_url
                        )
                      }
                    >
                      View Details <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>

        <div className="row mx-0">
          <div className="col-12 mb-4 px-2">
            <div
              className="card shadow summary-card bg-white"
              style={{ minHeight: "300px", borderRadius: "16px" }}
            >
              <div className="card-body p-4">
                <h5 className="card-title fw-bold text-dark mb-4">Organization Overview</h5>
                <p className="card-text text-muted">
                  Welcome to your organization management dashboard. Here you
                  can manage member organizations, committees, and focal
                  persons.
                </p>
                {dashboardData && (
                  <div className="mt-4">
                    <h6 className="fw-semibold text-dark mb-3">Total Summary:</h6>
                    <ul className="list-group list-group-flush">
                      <li className="list-group-item d-flex justify-content-between align-items-center border-0 py-2">
                        <span className="text-muted">Total Member Organizations</span>
                        <span className="badge bg-primary rounded-pill fs-6 px-3 py-2">
                          {dashboardData.member_organizations.count.toLocaleString()}
                        </span>
                      </li>
                      <li className="list-group-item d-flex justify-content-between align-items-center border-0 py-2">
                        <span className="text-muted">Total Committee Members</span>
                        <span className="badge bg-success rounded-pill fs-6 px-3 py-2">
                          {(
                            dashboardData.technical_committee.count +
                            dashboardData.executive_committee.count
                          ).toLocaleString()}
                        </span>
                      </li>
                      <li className="list-group-item d-flex justify-content-between align-items-center border-0 py-2">
                        <span className="text-muted">Total Focal Persons</span>
                        <span className="badge bg-warning rounded-pill fs-6 px-3 py-2">
                          {dashboardData.focal_persons.count.toLocaleString()}
                        </span>
                      </li>
                    </ul>
                  </div>
                )}
                {error && (
                  <div className="alert alert-danger mt-4 d-flex align-items-center" role="alert">
                    <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                    <div>Error: {error}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}