// src/pages/bgisp/DataViewer.jsx
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faExclamationTriangle,
  faSpinner,
  faEye,
  faFileAlt,
  faArrowLeft,
  faFilter,
} from "@fortawesome/free-solid-svg-icons";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
} from "@tanstack/react-table";
import Select from "react-select";
import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";
import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";

const DataViewer = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  useEffect(() => {
    document.title = "Data Viewer";
  }, []);

  const [metadataData, setMetadataData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const [selectedContributor, setSelectedContributor] = useState(null);
  const [selectedDatasetType, setSelectedDatasetType] = useState(null);
  const abortControllerRef = useRef(null);

  // Get filter parameters from URL
  const organizationId = searchParams.get('organization_id');
  const thematicAreaId = searchParams.get('thematic_area_id');
  const thematicAreaName = searchParams.get('thematic_area_name');
  const [isFilteredView, setIsFilteredView] = useState(false);

  // Use the translations hook
  const { language, toggleLanguage, t, translations } = useTranslations();

  // Check if we're in filtered view
  useEffect(() => {
    if (organizationId || thematicAreaId) {
      setIsFilteredView(true);
    }
  }, [organizationId, thematicAreaId]);

  // Get unique values for select options
  const contributorOptions = useMemo(() => {
    const uniqueContributors = [
      ...new Set(metadataData.map((item) => item.contributor).filter(Boolean)),
    ];
    return [
      { value: "", label: t.allContributors },
      ...uniqueContributors.map((contributor) => ({
        value: contributor,
        label: contributor,
      })),
    ];
  }, [metadataData, t.allContributors]);

  const datasetTypeOptions = useMemo(() => {
    const uniqueTypes = [
      ...new Set(metadataData.map((item) => item.data_type).filter(Boolean)),
    ];
    return [
      { value: "", label: t.allDatasetTypes },
      ...uniqueTypes.map((type) => ({
        value: type,
        label: type.charAt(0).toUpperCase() + type.slice(1),
      })),
    ];
  }, [metadataData, t.allDatasetTypes]);

  // Custom styles for react-select
  const customSelectStyles = {
    control: (base, state) => ({
      ...base,
      minWidth: 200,
      borderColor: state.isFocused ? "#008080" : "#ddd",
      boxShadow: state.isFocused ? "0 0 0 1px #008080" : "none",
      "&:hover": {
        borderColor: "#008080",
      },
      fontSize: "0.95rem",
      borderRadius: "4px",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isFocused ? "#f0f9ff" : "white",
      color: state.isSelected ? "#008080" : "#333",
      "&:active": {
        backgroundColor: "#008080",
        color: "white",
      },
    }),
    placeholder: (base) => ({
      ...base,
      color: "#999",
      fontSize: "0.95rem",
    }),
    singleValue: (base) => ({
      ...base,
      color: "#333",
      fontSize: "0.95rem",
    }),
    menu: (base) => ({
      ...base,
      zIndex: 999,
    }),
  };

  // Handle Back button click - Navigate to Organization Data tab
  const handleBackClick = () => {
    if (organizationId) {
      // Navigate back to organization view details, data tab
      navigate(`/organization/${organizationId}?tab=data`);
    } else {
      navigate(-1);
    }
  };

  // Handle Preview navigation
  const handlePreview = (recordId, title) => {
    navigate(`/data-viewer/download/${recordId}`, {
      state: { title: title },
    });
  };

  const columns = useMemo(
    () => [
      {
        header: t.sl,
        accessorKey: "sl",
        cell: (info) => (
          <span className="serial-number">{info.getValue()}</span>
        ),
        size: 70,
      },
      {
        header: t.contributor,
        accessorKey: "contributor",
        cell: (info) => info.getValue() || "—",
        size: 200,
      },
      {
        header: t.title,
        accessorKey: "title",
        cell: (info) => info.getValue() || "—",
        size: 300,
      },
      {
        header: t.datasetType,
        accessorKey: "data_type",
        cell: (info) => info.getValue() || "—",
        size: 150,
      },
      {
        header: t.preview || "Preview",
        accessorKey: "preview",
        cell: ({ row }) => {
          const records = row.original.records;
          const title = row.original.title;
          const firstRecordId =
            records && records.length > 0 ? records[0].id : null;

          return (
            <button
              className="btn-preview"
              onClick={() => {
                if (firstRecordId) {
                  navigate(`/data-viewer/download/${firstRecordId}`, {
                    state: { title: title },
                  });
                }
              }}
              disabled={!firstRecordId}
            >
              <FontAwesomeIcon icon={faEye} className="me-1" />
              {t.preview || "Preview"}
            </button>
          );
        },
        size: 120,
      },
    ],
    [t, navigate],
  );

  // Filter data based on filters
  const filteredData = useMemo(() => {
    if (!metadataData.length) return [];

    let filtered = [...metadataData];

    if (selectedContributor && selectedContributor.value) {
      filtered = filtered.filter(
        (item) => item.contributor === selectedContributor.value,
      );
    }

    if (selectedDatasetType && selectedDatasetType.value) {
      filtered = filtered.filter(
        (item) => item.data_type === selectedDatasetType.value,
      );
    }

    return filtered;
  }, [metadataData, selectedContributor, selectedDatasetType]);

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

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedContributor(null);
    setSelectedDatasetType(null);
  };

  // Fetch data storage records
  const fetchDataStorageRecords = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);
    try {
      const langParam = language === "EN" ? "en" : "bn";
      
      // Build API URL based on whether we have filter parameters
      let apiUrl;
      if (organizationId || thematicAreaId) {
        // Use filtered API endpoint
        const params = new URLSearchParams();
        if (organizationId) params.append('organization_id', organizationId);
        if (thematicAreaId) params.append('thematic_area_id', thematicAreaId);
        params.append('lang', langParam);
        apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/data/filtered/?${params.toString()}`;
      } else {
        // Use regular data view endpoint
        apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/data/view/?lang=${langParam}`;
      }
      
      console.log("Fetching data from:", apiUrl);

      const response = await fetch(apiUrl, {
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Data received:", result.data?.length || 0, "records");

      // Add serial number to each record
      const dataWithSl = (result.data || []).map((item, index) => ({
        ...item,
        sl: (index + 1).toString(),
        id: item.id,
      }));

      setMetadataData(dataWithSl);
      setLoading(false);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Error fetching data storage records:", error);
        setError(error.message);
        setMetadataData([]);
        setLoading(false);
      }
    }
  }, [language, organizationId, thematicAreaId]);

  useEffect(() => {
    fetchDataStorageRecords();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchDataStorageRecords]);

  // Get page title based on view type
  const getPageTitle = () => {
    if (isFilteredView && thematicAreaName) {
      return decodeURIComponent(thematicAreaName);
    }
    return t.dataViewer || "Data Viewer";
  };

  return (
    <div className="metadata-page">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />
      <div className="metadata-main-content">
        <div className="container px-4 py-4">
          <div
            className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3"
            style={{ marginTop: 72 }}
          >
            <div className="d-flex align-items-center gap-3">
              <h3 className="fw-bold mb-2">{getPageTitle()}</h3>
              {isFilteredView && (
                <button
                  className="btn-preview"
                  onClick={handleBackClick}
                  title="Back to Organization Data"
                >
                  <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
                  Back
                </button>
              )}
              
            </div>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <div className="filter-container" style={{ minWidth: "200px" }}>
                <Select
                  options={contributorOptions}
                  value={selectedContributor}
                  onChange={setSelectedContributor}
                  placeholder={t.filterContributor}
                  isClearable={true}
                  styles={customSelectStyles}
                  className="contributor-select"
                  classNamePrefix="react-select"
                />
              </div>

              <div className="filter-container" style={{ minWidth: "200px" }}>
                <Select
                  options={datasetTypeOptions}
                  value={selectedDatasetType}
                  onChange={setSelectedDatasetType}
                  placeholder={t.filterDatasetType}
                  isClearable={true}
                  styles={customSelectStyles}
                  className="dataset-type-select"
                  classNamePrefix="react-select"
                />
              </div>

              {(selectedContributor || selectedDatasetType) && (
                <button
                  className="clear-filters-btn"
                  onClick={clearAllFilters}
                  style={{
                    backgroundColor: "#f8f9fa",
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    padding: "6px 12px",
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    color: "#666",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = "#e9ecef";
                    e.target.style.borderColor = "#008080";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = "#f8f9fa";
                    e.target.style.borderColor = "#ddd";
                  }}
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>

          {error ? (
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <h3>{t.error}</h3>
              <p>{error}</p>
              <button
                className="retry-btn"
                onClick={() => fetchDataStorageRecords()}
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>{t.loading}</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="metadata-table">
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
                  {table.getRowModel().rows.length > 0 ? (
                    table.getRowModel().rows.map((row) => (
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
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={columns.length}
                        style={{ textAlign: "center", padding: "40px" }}
                      >
                        {t.noRecordsFound}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {filteredData.length > 0 && (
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
                      onClick={() =>
                        table.setPageIndex(table.getPageCount() - 1)
                      }
                      disabled={!table.getCanNextPage()}
                      className="pagination-btn"
                    >
                      Last
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />

      <style jsx>{`
        .metadata-page {
          min-height: 100vh;
          background-color: #f8f9fa;
        }

        .metadata-main-content {
          background-color: white;
          min-height: calc(100vh - 200px);
        }

        .filter-container {
          margin-right: 4px;
        }

        .table-container {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 4px;
          overflow: auto;
        }

        .metadata-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .metadata-table thead {
          background-color: #f8f9fa;
          border-bottom: 2px solid #008080;
        }

        .metadata-table th {
          padding: 12px 15px;
          text-align: left;
          font-weight: 600;
          color: #333;
          white-space: nowrap;
        }

        .metadata-table tbody tr {
          border-bottom: 1px solid #e9ecef;
        }

        .metadata-table tbody tr:nth-child(even) {
          background-color: #f8f9fa;
        }

        .metadata-table tbody tr:hover {
          background-color: #f0f9ff;
        }

        .metadata-table td {
          padding: 12px 15px;
          color: #333;
        }

        .serial-number {
          display: inline-block;
          color: #333;
        }

        .btn-preview {
          background-color: #008080;
          color: white;
          border: none;
          padding: 6px 12px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.85rem;
          transition: all 0.3s ease;
        }

        .btn-preview:hover:not(:disabled) {
          background-color: #006666;
          transform: translateY(-1px);
        }

        .btn-preview:disabled {
          background-color: #6c757d;
          cursor: not-allowed;
          opacity: 0.65;
        }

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

        .me-1 {
          margin-right: 4px;
        }

        .me-2 {
          margin-right: 8px;
        }

        .ms-1 {
          margin-left: 4px;
        }

        @media (max-width: 992px) {
          .d-flex.justify-content-between {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 1rem;
          }

          .d-flex.align-items-center.gap-3 {
            width: 100%;
            flex-direction: column;
            align-items: stretch !important;
          }

          .filter-container {
            width: 100%;
            margin-right: 0;
          }

          .pagination-container {
            flex-direction: column;
            gap: 10px;
          }

          .metadata-table {
            font-size: 12px;
          }

          .metadata-table th,
          .metadata-table td {
            padding: 8px 10px;
          }

          .btn-preview {
            padding: 4px 8px;
            font-size: 0.75rem;
            min-width: 70px;
          }
        }
      `}</style>
    </div>
  );
};

export default DataViewer;