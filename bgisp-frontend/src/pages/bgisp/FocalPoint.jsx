import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faEye } from "@fortawesome/free-solid-svg-icons";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
} from "@tanstack/react-table";
import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";

import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";

// Helper function to construct image URLs
const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  // Construct full URL by combining base URL and image path
  return `${import.meta.env.VITE_API_BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};

const FocalPoint = () => {
  useEffect(() => {
    document.title = "Focal Points";
  }, []);

  const [organizationData, setOrganizationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const { language, toggleLanguage, t, translations } = useTranslations();

  // Define columns with Image, Name, Organization and View Details button
  const columns = useMemo(
    () => [
      {
        header: "SL",
        accessorKey: "sl",
        cell: (info) => (
          <span className="serial-number">{info.getValue()}</span>
        ),
        size: 70,
      },
      {
        header: "Image",
        accessorKey: "image_url",
        cell: (info) => (
          <div className="person-image-container">
            {info.getValue() ? (
              <img
                src={info.getValue()}
                alt="Person"
                className="person-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/test.png";
                }}
              />
            ) : (
              <div className="person-image-placeholder">
                <span>No Image</span>
              </div>
            )}
          </div>
        ),
        size: 100,
      },
      {
        header: "Name",
        accessorKey: language === "EN" ? "name" : "name_bn",
        cell: (info) => info.getValue() || "—",
        size: 200,
      },
      {
        header: "Organization",
        accessorKey: "organization",
        cell: (info) => info.getValue() || "—",
        size: 250,
      },
      {
        header: "Action",
        accessorKey: "action",
        cell: (info) => (
          <button
            className="view-details-btn"
            onClick={() => handleViewDetails(info.row.original)}
          >
            <FontAwesomeIcon icon={faEye} className="me-1" />
            More Info
          </button>
        ),
        size: 130,
      },
    ],
    [language],
  );

  // Handle view details click
  const handleViewDetails = (person) => {
    setSelectedPerson(person);
    setShowModal(true);
  };

  // Handle close modal
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPerson(null);
  };

  // Filter data based on search
  const filteredData = useMemo(() => {
    if (!organizationData.length) return [];

    let filtered = [...organizationData];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (person) =>
          person.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          person.name_bn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          person.organization
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          person.designation
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          person.designation_bn
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          person.phone
            ?.toString()
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          person.email?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    return filtered;
  }, [searchTerm, organizationData]);

  // Create table instance
  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      globalFilter: filtering,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFiltering,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 15,
      },
    },
  });

  useEffect(() => {
    const fetchOrganizationData = async () => {
      try {
        setLoading(true);
        setError(null);

        const langParam = language === "EN" ? "en" : "bn";
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/get_focal_persons/?lang=${langParam}`,
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Add serial numbers and full image URLs to the data
        const dataWithSl = data.map((item, index) => ({
          ...item,
          sl: (index + 1).toString(),
          id: item.id || index,
          image_url: item.image ? getImageUrl(item.image) : null,
        }));

        setOrganizationData(dataWithSl);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching focal points data:", error);
        setError("Failed to load focal points. Please try again later.");
        setLoading(false);
        setOrganizationData([]);
      }
    };

    fetchOrganizationData();
  }, [language]);

  // Clear search
  const clearSearch = () => {
    setSearchTerm("");
  };

  return (
    <div className="focal-page">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      {/* Main Content */}
      <div className="organization-main-content">
        <div className="container px-4 py-4">
          <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
            {/* Navigation section */}
          </div>

          {/* Title and Filters */}
          <div
            className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3"
            style={{ marginTop: 72 }}
          >
            <h3 className="fw-bold mb-0">Focal Points</h3>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <div className="search-container-small">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="search-icon-small"
                />
                <input
                  type="text"
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input-small"
                />
                {searchTerm && (
                  <button className="clear-search-small" onClick={clearSearch}>
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Table */}
          {error ? (
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <h3>Error Loading Data</h3>
              <p>{error}</p>
              <button
                className="retry-btn"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          ) : loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading Focal Points...</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="committee-table">
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <th
                          key={header.id}
                          onClick={header.column.getToggleSortingHandler()}
                          style={{
                            width: header.getSize(),
                            cursor: header.column.getCanSort()
                              ? "pointer"
                              : "default",
                          }}
                        >
                          <div className="d-flex align-items-center">
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {header.column.getIsSorted() && (
                              <span className="ms-1">
                                {header.column.getIsSorted() === "asc"
                                  ? " ↑"
                                  : " ↓"}
                              </span>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="pagination-container">
                <div className="pagination-info">
                  Showing{" "}
                  {table.getState().pagination.pageIndex *
                    table.getState().pagination.pageSize +
                    1}{" "}
                  to{" "}
                  {Math.min(
                    (table.getState().pagination.pageIndex + 1) *
                      table.getState().pagination.pageSize,
                    filteredData.length,
                  )}{" "}
                  of {filteredData.length} entries
                </div>
                <div className="pagination-controls">
                  <button
                    onClick={() => table.setPageIndex(0)}
                    disabled={!table.getCanPreviousPage()}
                    className="pagination-btn"
                  >
                    First
                  </button>
                  <button
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                    className="pagination-btn"
                  >
                    Previous
                  </button>
                  <span className="pagination-page">
                    Page {table.getState().pagination.pageIndex + 1} of{" "}
                    {table.getPageCount()}
                  </span>
                  <button
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                    className="pagination-btn"
                  >
                    Next
                  </button>
                  <button
                    onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                    disabled={!table.getCanNextPage()}
                    className="pagination-btn"
                  >
                    Last
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showModal && selectedPerson && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h4 className="modal-title">Focal Person Details</h4>
              <button className="modal-close-btn" onClick={handleCloseModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-image-section">
                {selectedPerson.image_url ? (
                  <img
                    src={selectedPerson.image_url}
                    alt={selectedPerson.name || "Person"}
                    className="modal-person-image"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/default-avatar.png";
                    }}
                  />
                ) : (
                  <div className="modal-image-placeholder">
                    <span>No Image Available</span>
                  </div>
                )}
              </div>
              <div className="modal-details-section">
                <div className="detail-row">
                  <label className="detail-label">Designation:</label>
                  <span className="detail-value">
                    {language === "EN" 
                      ? (selectedPerson.designation || "—") 
                      : (selectedPerson.designation_bn || "—")}
                  </span>
                </div>
                <div className="detail-row">
                  <label className="detail-label">Phone:</label>
                  <span className="detail-value">
                    {selectedPerson.phone || "—"}
                  </span>
                </div>
                <div className="detail-row">
                  <label className="detail-label">Email:</label>
                  <span className="detail-value">
                    {selectedPerson.email || "—"}
                  </span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-close-button" onClick={handleCloseModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      {/* Styles */}
      <style jsx>{`
        .focal-page {
          min-height: 100vh;
          background-color: #f8f9fa;
        }

        .organization-main-content {
          background-color: white;
          min-height: calc(100vh - 200px);
        }

        .main-nav {
          display: flex;
          gap: 1.5rem;
        }

        .nav-link {
          color: #333;
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
        }

        .nav-link:hover {
          color: #008080;
        }

        .text-teal {
          color: #008080;
        }

        .search-small {
          cursor: pointer;
        }

        .auth-buttons .btn-link {
          text-decoration: none;
          color: #333;
          font-weight: 500;
        }

        .auth-buttons .btn-link:hover {
          color: #008080;
        }

        .search-container-small {
          position: relative;
          width: 250px;
        }

        .search-icon-small {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #999;
          font-size: 0.9rem;
        }

        .search-input-small {
          width: 100%;
          padding: 8px 12px 8px 35px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 0.95rem;
          outline: none;
        }

        .search-input-small:focus {
          border-color: #008080;
        }

        .clear-search-small {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #999;
          font-size: 1.2rem;
          cursor: pointer;
          padding: 0;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .clear-search-small:hover {
          color: #333;
        }

        /* Table Styles */
        .table-container {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 4px;
          overflow: auto;
        }

        .committee-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .committee-table thead {
          background-color: #f8f9fa;
          border-bottom: 2px solid #008080;
        }

        .committee-table th {
          padding: 12px 15px;
          text-align: left;
          font-weight: 600;
          color: #333;
          white-space: nowrap;
        }

        .committee-table tbody tr {
          border-bottom: 1px solid #e9ecef;
        }

        .committee-table tbody tr:nth-child(even) {
          background-color: #f8f9fa;
        }

        .committee-table tbody tr:hover {
          background-color: #f0f9ff;
        }

        .committee-table td {
          padding: 12px 15px;
          color: #333;
        }

        .serial-number {
          display: inline-block;
          color: #333;
        }

        /* Person Image Styles */
        .person-image-container {
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .person-image {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #e9ecef;
        }

        .person-image-placeholder {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background-color: #f0f0f0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          color: #999;
          border: 2px solid #e9ecef;
        }

        /* View Details Button */
        .view-details-btn {
          background-color: #008080;
          color: white;
          border: none;
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 0.85rem;
          cursor: pointer;
          transition: background-color 0.3s;
          white-space: nowrap;
        }

        .view-details-btn:hover {
          background-color: #006666;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .modal-content {
          background: white;
          border-radius: 8px;
          max-width: 600px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
          from {
            transform: translateY(-50px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .modal-header {
          padding: 20px 24px;
          border-bottom: 1px solid #e9ecef;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .modal-title {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 600;
          color: #333;
        }

        .modal-close-btn {
          background: none;
          border: none;
          font-size: 28px;
          color: #999;
          cursor: pointer;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          transition: background-color 0.3s;
        }

        .modal-close-btn:hover {
          background-color: #f0f0f0;
          color: #333;
        }

        .modal-body {
          padding: 24px;
        }

        .modal-image-section {
          display: flex;
          justify-content: center;
          margin-bottom: 24px;
        }

        .modal-person-image {
          width: 150px;
          height: 150px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid #008080;
        }

        .modal-image-placeholder {
          width: 150px;
          height: 150px;
          border-radius: 50%;
          background-color: #f0f0f0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #999;
          border: 3px solid #e9ecef;
        }

        .modal-details-section {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .detail-row {
          display: flex;
          border-bottom: 1px solid #f0f0f0;
          padding-bottom: 8px;
        }

        .detail-label {
          font-weight: 600;
          color: #555;
          min-width: 120px;
          font-size: 0.95rem;
        }

        .detail-value {
          color: #333;
          font-size: 0.95rem;
          word-break: break-word;
        }

        .modal-footer {
          padding: 16px 24px;
          border-top: 1px solid #e9ecef;
          display: flex;
          justify-content: flex-end;
        }

        .modal-close-button {
          background-color: #6c757d;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 4px;
          font-size: 0.95rem;
          cursor: pointer;
          transition: background-color 0.3s;
        }

        .modal-close-button:hover {
          background-color: #5a6268;
        }

        /* Pagination */
        .pagination-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-top: 1px solid #e9ecef;
          background: white;
        }

        .pagination-info {
          color: #666;
          font-size: 0.9rem;
        }

        .pagination-controls {
          display: flex;
          gap: 5px;
        }

        .pagination-btn {
          padding: 6px 12px;
          border: 1px solid #ddd;
          background: white;
          color: #333;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.9rem;
        }

        .pagination-btn:hover:not(:disabled) {
          background-color: #f0f0f0;
          border-color: #008080;
          color: #008080;
        }

        .pagination-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-page {
          padding: 6px 12px;
          color: #333;
          font-size: 0.9rem;
        }

        .footer-note {
          font-size: 0.85rem;
          color: #6c757d;
        }

        /* States */
        .error-state,
        .loading-state {
          text-align: center;
          padding: 60px 20px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          margin: 20px 0;
        }

        .error-icon {
          font-size: 3rem;
          margin-bottom: 15px;
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid #f0f0f0;
          border-left: 3px solid #008080;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 15px;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .retry-btn {
          background: #008080;
          color: white;
          border: none;
          padding: 10px 25px;
          border-radius: 4px;
          font-weight: 500;
          cursor: pointer;
          margin-top: 15px;
        }

        .retry-btn:hover {
          background: #006666;
        }

        /* Responsive */
        @media (max-width: 1200px) {
          .main-nav {
            gap: 1rem;
          }

          .main-nav .nav-link {
            font-size: 0.85rem;
          }
        }

        @media (max-width: 992px) {
          .d-flex.justify-content-between {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 1rem;
          }

          .pagination-container {
            flex-direction: column;
            gap: 10px;
          }

          .modal-content {
            width: 95%;
            margin: 20px;
          }

          .detail-row {
            flex-direction: column;
            gap: 4px;
          }

          .detail-label {
            min-width: auto;
          }
        }

        @media (max-width: 768px) {
          .committee-table {
            font-size: 12px;
          }

          .committee-table th,
          .committee-table td {
            padding: 8px 10px;
          }

          .person-image {
            width: 40px;
            height: 40px;
          }

          .person-image-placeholder {
            width: 40px;
            height: 40px;
            font-size: 8px;
          }

          .view-details-btn {
            padding: 4px 8px;
            font-size: 0.75rem;
          }

          .modal-person-image,
          .modal-image-placeholder {
            width: 120px;
            height: 120px;
          }
        }
      `}</style>
    </div>
  );
};

export default FocalPoint;