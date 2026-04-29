import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faDownload,
  faExclamationTriangle,
} from "@fortawesome/free-solid-svg-icons";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import * as XLSX from "xlsx";
import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";
import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";

const MetadataDetailsPage = () => {
  useEffect(() => {
    document.title = "Metadata Details";
  }, []);

  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [metadataRecord, setMetadataRecord] = useState(null);
  const [error, setError] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [language, setLanguage] = useState("EN");
  const navigate = useNavigate();
  const abortControllerRef = useRef(null);

  // Translations object
  const translations = {
    EN: {
      home: "Home",
      mapViewer: "Map Viewer",
      organization: "Organization",
      committees: "Committees",
      technicalCommittee: "Technical Committee",
      executiveCommittee: "Executive Committee",
      tools: "Tools",
      dataViewer: "Data Viewer",
      integratedGeoportal: "Integrated Geoportal",
      geocodeMap: "Geocode Map",
      geocodeManagement: "Geocode Tabular",
      dataDisseminate: "Data Dissemination",
      others: "Others",
      focalPersons: "Focal Points",
      gallery: "Gallery",
      metadata: "Metadata",
      signIn: "Sign In",
      copyright:
        "Copyright © Bangladesh Bureau of Statistics. All rights reserved.",
      developed: " Developed by: ",

      // Metadata specific translations
      field: "Field",
      value: "Value",
      title: "Title",
      abstract: "Abstract",
      quality_and_extend: "Quality and Extent",
      completeness: "Completeness",
      history_of_dataset: "Dataset History",
      purpose_of_production: "Production Purpose",
      process_description: "Process Description",
      type_of_dataset: "Dataset Type",
      dataset_language: "Dataset Language",
      additional_information: "Additional Information",
      contributor: "Contributor",
      error: "Error",
      loading: "Loading metadata details...",
      noData: "No metadata record found",
      back: "Back",
      download: "Download",
      notAvailable: "Not available",
    },
    BN: {
      home: "হোম",
      mapViewer: "মানচিত্র দর্শক",
      organization: "সংগঠন",
      committees: "কমিটি",
      technicalCommittee: "প্রযুক্তিগত কমিটি",
      executiveCommittee: "কার্যনির্বাহী কমিটি",
      tools: "টুলস",
      dataViewer: "ডেটা দর্শক",
      integratedGeoportal: "সমন্বিত জিওপোর্টাল",
      geocodeMap: "জিওকোড মানচিত্র",
      geocodeManagement: "জিওকোড ট্যাবুলার",
      dataDisseminate: "ডেটা প্রচার",
      others: "অন্যান্য",
      focalPersons: "কেন্দ্রীয় ব্যক্তি",
      gallery: "গ্যালারি",
      metadata: "মেটাডেটা",
      signIn: "সাইন ইন",
      copyright: "কপিরাইট © বাংলাদেশ পরিসংখ্যান ব্যুরো। সর্বস্বত্ব সংরক্ষিত।",
      developed: " সফটওয়্যার প্রস্তুত : ",

      // Metadata specific translations
      field: "ফিল্ড",
      value: "মান",
      title: "শিরোনাম",
      abstract: "সারসংক্ষেপ",
      quality_and_extend: "গুণমান ও পরিসর",
      completeness: "সম্পূর্ণতা",
      history_of_dataset: "ডেটাসেটের ইতিহাস",
      purpose_of_production: "উৎপাদনের উদ্দেশ্য",
      process_description: "প্রক্রিয়া বর্ণনা",
      type_of_dataset: "ডেটাসেটের ধরন",
      dataset_language: "ডেটাসেট ভাষা",
      additional_information: "অতিরিক্ত তথ্য",
      contributor: "অবদানকারী",
      error: "ত্রুটি",
      loading: "মেটাডেটা বিবরণ লোড হচ্ছে...",
      noData: "কোন মেটাডেটা রেকর্ড পাওয়া যায়নি",
      back: "পিছনে",
      download: "ডাউনলোড",
      notAvailable: "উপলব্ধ নয়",
    },
  };

  // Toggle language function
  const toggleLanguage = () => {
    setLanguage((prevLang) => (prevLang === "EN" ? "BN" : "EN"));
  };

  // Get current translations based on language state
  const t = translations[language];

  // Check if screen is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Field configuration for display
  const fieldConfig = useMemo(() => [
    { key: "title", label: t.title },
    { key: "abstract", label: t.abstract },
    { key: "quality_and_extend", label: t.quality_and_extend },
    { key: "completeness", label: t.completeness },
    { key: "dataset_history", label: t.history_of_dataset },
    { key: "production_purpose", label: t.purpose_of_production },
    { key: "process_description", label: t.process_description },
    { key: "dataset_type", label: t.type_of_dataset },
    { key: "dataset_language", label: t.dataset_language },
    { key: "additional_information", label: t.additional_information },
    { key: "contributor", label: t.contributor },
  ], [t]);

  // Prepare table data from metadata record
  const tableData = useMemo(() => {
    if (!metadataRecord) return [];
    
    return fieldConfig.map((field) => ({
      field: field.label,
      value: metadataRecord[field.key] === null ||
        metadataRecord[field.key] === undefined ||
        metadataRecord[field.key] === ""
        ? t.notAvailable
        : String(metadataRecord[field.key]),
    }));
  }, [metadataRecord, fieldConfig, t]);

  // Define columns for React Table - matching the structure from Metadata.jsx
  const columns = useMemo(
    () => [
      {
        header: t.field,
        accessorKey: "field",
        cell: (info) => (
          <span className="serial-number">{info.getValue()}</span>
        ),
        size: 200,
      },
      {
        header: t.value,
        accessorKey: "value",
        cell: (info) => (
          <div className="field-value-content">{info.getValue()}</div>
        ),
        size: 500,
      },
    ],
    [t]
  );

  // Create table instance with same configuration as Metadata.jsx
  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  // Fetch metadata record by id
  const fetchMetadataRecord = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);
    try {
      const langParam = language === "EN" ? "en" : "bn";
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/get_metadata/?lang=${langParam}`,
        { signal: abortControllerRef.current.signal }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      // Find the record with matching id
      const record = result.find((item) => item.id === parseInt(id));
      
      if (!record) {
        throw new Error("Metadata record not found");
      }
      
      setMetadataRecord(record);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Error fetching metadata:", error);
        setError(error.message);
        setMetadataRecord(null);
      }
    } finally {
      setLoading(false);
    }
  }, [language, id]);

  // Handle download as Excel
  const handleDownload = () => {
    if (!metadataRecord) return;

    // Prepare data for Excel export
    const excelData = fieldConfig.map((field) => ({
      Field: field.label,
      Value:
        metadataRecord[field.key] === null ||
        metadataRecord[field.key] === undefined ||
        metadataRecord[field.key] === ""
          ? t.notAvailable
          : String(metadataRecord[field.key]),
    }));

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Metadata Details");

    // Set column widths
    ws["!cols"] = [{ wch: 30 }, { wch: 50 }];

    // Generate filename with title
    const fileName = `${metadataRecord.title || "record"}.xlsx`;
    
    // Download file
    XLSX.writeFile(wb, fileName);
  };

  // Handle back navigation
  const handleBack = () => {
    navigate("/metadata");
  };

  useEffect(() => {
    fetchMetadataRecord();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchMetadataRecord]);

  return (
    <div className="metadata-page">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translations}
      />
      <div className="metadata-main-content">
        <div className="container px-4 py-4">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3" style={{ marginTop: 72 }}>
            <h3 className="fw-bold mb-0">{metadataRecord?.title || t.metadata}</h3>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <button
                className="btn-view-details"
                onClick={handleBack}
              >
                <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                {t.back}
              </button>
              <button
                className="btn-view-details"
                onClick={handleDownload}
                disabled={!metadataRecord}
              >
                <FontAwesomeIcon icon={faDownload} className="me-1" />
                {t.download}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <h3>{t.error}</h3>
              <p>{error}</p>
              <button
                className="retry-btn"
                onClick={() => fetchMetadataRecord()}
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>{t.loading}</p>
            </div>
          )}

          {/* Data Display - Using React Table with same classes as Metadata.jsx */}
          {!loading && metadataRecord && (
            <div className="table-container">
              {isMobile ? (
                <div className="mobile-table-view">
                  {tableData.map((item, index) => (
                    <div key={index} className="mobile-card">
                      <div className="mobile-card-header">
                        <span className="mobile-card-title">{item.field}</span>
                      </div>
                      <div className="mobile-card-content">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <table className="metadata-table">
                  <thead>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <th
                            key={header.id}
                            style={{
                              width: header.getSize(),
                              cursor: "pointer",
                            }}
                          >
                            <div className="d-flex align-items-center">
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext()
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
                              cell.getContext()
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* No records message */}
          {!loading && !metadataRecord && (
            <div className="error-state">
              <div className="error-icon">📄</div>
              <h3>{t.noData}</h3>
              <button
                className="retry-btn"
                onClick={handleBack}
              >
                <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                {t.back}
              </button>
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

      <style jsx>{`
        .metadata-page {
          min-height: 100vh;
          background-color: #f8f9fa;
        }

        .metadata-main-content {
          background-color: white;
          min-height: calc(100vh - 200px);
        }

        .btn-view-details {
          background-color: #008080;
          color: white;
          border: none;
          padding: 6px 12px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.85rem;
          transition: all 0.3s ease;
        }

        .btn-view-details:hover:not(:disabled) {
          background-color: #006666;
          transform: translateY(-1px);
        }

        .btn-view-details:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        /* Table Container - EXACT same as Metadata.jsx */
        .table-container {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 4px;
          overflow: auto;
        }

        /* Metadata Table - EXACT same class and styling as Metadata.jsx */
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
          font-weight: 600;
        }

        .field-value-content {
          color: #495057;
          line-height: 1.5;
          word-break: break-word;
        }

        /* Error and Loading States - EXACT same as Metadata.jsx */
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
          transition: all 0.3s ease;
        }

        .retry-btn:hover {
          background: #006666;
          transform: translateY(-1px);
        }

        /* Mobile card styles - matching mobile design pattern */
        .mobile-table-view {
          padding: 15px;
        }

        .mobile-card {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          margin-bottom: 15px;
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .mobile-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transform: translateY(-2px);
        }

        .mobile-card-header {
          background-color: #f8f9fa;
          padding: 12px 15px;
          border-bottom: 2px solid #008080;
        }

        .mobile-card-title {
          font-weight: 600;
          color: #333;
          font-size: 0.9rem;
        }

        .mobile-card-content {
          padding: 12px 15px;
          color: #495057;
          font-size: 0.85rem;
          line-height: 1.5;
          word-break: break-word;
        }

        /* Responsive - EXACT same breakpoints as Metadata.jsx */
        @media (max-width: 992px) {
          .d-flex.justify-content-between {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 1rem;
          }

          .metadata-table {
            font-size: 12px;
          }

          .metadata-table th,
          .metadata-table td {
            padding: 8px 10px;
          }
        }

        @media (max-width: 768px) {
          .metadata-main-content {
            min-height: calc(100vh - 180px);
          }

          .mobile-card-header {
            padding: 10px 12px;
          }

          .mobile-card-title {
            font-size: 0.88rem;
          }

          .mobile-card-content {
            padding: 10px 12px;
            font-size: 0.83rem;
          }
        }

        @media (max-width: 576px) {
          .container {
            padding-left: 0.75rem !important;
            padding-right: 0.75rem !important;
          }

          .btn-view-details {
            padding: 4px 8px;
            font-size: 0.75rem;
          }

          .mobile-card-header {
            padding: 8px 10px;
          }

          .mobile-card-title {
            font-size: 0.85rem;
          }

          .mobile-card-content {
            padding: 8px 10px;
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
};

export default MetadataDetailsPage;