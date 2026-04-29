import { useState, useEffect, useCallback, useRef, useMemo, memo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faDownload,
  faSpinner,
  faExclamationTriangle,
  faFileAlt,
  faDatabase,
  faLock,
  faEye,
  faFileArchive,
  faTimes,
  faFileExcel,
  faFileWord,
  faFilePdf,
  faFileImage,
  faFileLines,
} from "@fortawesome/free-solid-svg-icons";
import * as XLSX from "xlsx";
import "../../styles/HomePage.css";
import "../../styles/NavbarPage.css";
import NavbarPagesHeader from "../../components/Header";
import PagesFooter from "../../components/Footer";
import { useTranslations } from "../../components/useTranslations";

// File Preview Modal Component - No download button, only close button
const FilePreviewModal = memo(
  ({ isOpen, onClose, file, fileContent, loading, language, translations }) => {
    const t = translations[language];

    if (!isOpen) return null;

    const getFileExtension = (fileName) => {
      if (!fileName) return "";
      return fileName.split(".").pop().toLowerCase();
    };

    const extension = getFileExtension(file?.file_name);
    const isImage = [
      "jpg",
      "jpeg",
      "png",
      "gif",
      "webp",
      "bmp",
      "svg",
    ].includes(extension);
    const isPDF = extension === "pdf";
    const isExcel = ["xlsx", "xls", "xlsm"].includes(extension);
    const isCSV = extension === "csv";
    const isWord = ["doc", "docx"].includes(extension);
    const isText = ["txt", "text", "md"].includes(extension);

    const renderPreviewContent = () => {
      if (loading) {
        return (
          <div className="preview-loading">
            <div className="loading-spinner-small"></div>
            <p>{t.loadingPreview}</p>
          </div>
        );
      }

      if (isImage && file?.data_storage_url) {
        return (
          <div className="preview-image-container">
            <img
              src={`${import.meta.env.VITE_API_BASE_URL}${file.data_storage_url}`}
              alt={file.title || file.file_name}
              className="preview-image"
              loading="lazy"
            />
          </div>
        );
      }

      if (isPDF && file?.data_storage_url) {
        return (
          <div className="preview-pdf-container">
            <iframe
              src={`${import.meta.env.VITE_API_BASE_URL}${file.data_storage_url}#toolbar=0`}
              title={file.title || file.file_name}
              className="preview-pdf"
              loading="lazy"
            />
          </div>
        );
      }

      if ((isExcel || isCSV) && fileContent) {
        return (
          <div className="preview-table-container">
            <div className="preview-table-wrapper">
              <table className="preview-table">
                <tbody>
                  {fileContent.slice(0, 100).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex}>{cell || "—"}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {fileContent.length > 100 && (
                <div className="preview-truncate-message">
                  {t.showingFirst} 100 {t.rows}
                </div>
              )}
            </div>
          </div>
        );
      }

      if (isWord && fileContent) {
        return (
          <div className="preview-text-container">
            <div className="preview-text-content">
              {fileContent
                .split("\n")
                .slice(0, 500)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
          </div>
        );
      }

      if (isText && fileContent) {
        return (
          <div className="preview-text-container">
            <pre className="preview-text">{fileContent.slice(0, 50000)}</pre>
          </div>
        );
      }

      return (
        <div className="preview-not-supported">
          <FontAwesomeIcon icon={faFileAlt} className="not-supported-icon" />
          <p>{t.previewNotSupported}</p>
        </div>
      );
    };

    return (
      <div className="modal-overlay preview-modal-overlay" onClick={onClose}>
        <div
          className="modal-content preview-modal-content"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header preview-modal-header">
            <h3>
              <FontAwesomeIcon icon={faEye} className="me-2" />
              {t.preview} -{" "}
              {file?.title || file?.file_name?.split("/").pop() || "File"}
            </h3>
            <button className="modal-close" onClick={onClose}>
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
          <div className="modal-body preview-modal-body">
            {renderPreviewContent()}
          </div>
        </div>
      </div>
    );
  },
);

FilePreviewModal.displayName = "FilePreviewModal";

// Shapefile Card Component - Single card for all shapefiles
const ShapefileCard = memo(({ onDownload, t, downloading }) => {
  return (
    <div className="file-card shapefile-card">
      <div className="file-card-icon shapefile-icon-overlay">
        <FontAwesomeIcon icon={faDatabase} />
        <div className="preview-not-possible-badge">
          <span>Preview not possible</span>
        </div>
      </div>
      <div className="file-card-content">
        <h4 className="file-card-title" title="Shapefile Data">
          Shapefile Data
        </h4>
        <div className="file-card-type">
          <span className={`type-badge shape`}>Shapefile</span>
        </div>
        <div className="file-card-actions">
          <button
            className="card-btn card-btn-download shapefile-download-btn"
            onClick={onDownload}
            disabled={downloading}
          >
            {downloading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin className="me-1" />
                {t.downloading}
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faDownload} className="me-1" />
                {t.shapefileDownload}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

ShapefileCard.displayName = "ShapefileCard";

// Error Message Modal
const ErrorMessageModal = memo(
  ({ isOpen, onClose, message, language, translations }) => {
    const t = translations[language];

    if (!isOpen) return null;

    return (
      <div className="modal-overlay" onClick={onClose}>
        <div
          className="modal-content error-modal"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header error-header">
            <div className="modal-icon error-icon-modal">
              <FontAwesomeIcon icon={faExclamationTriangle} />
            </div>
            <button className="modal-close" onClick={onClose}>
              <FontAwesomeIcon icon={faTimes} />
            </button>
            <h3>{t.error}</h3>
          </div>
          <div className="modal-body">
            <p className="modal-message">{message}</p>
          </div>
          <div className="modal-footer">
            <button className="modal-btn modal-btn-primary" onClick={onClose}>
              {t.close}
            </button>
          </div>
        </div>
      </div>
    );
  },
);

ErrorMessageModal.displayName = "ErrorMessageModal";

// File Card Component
const FileCard = memo(({ file, onView, onDownload, t, downloadingFileId }) => {
  const getFileIcon = useCallback(() => {
    const extension = file.file_name?.split(".").pop()?.toLowerCase() || "";
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension))
      return faFileImage;
    if (["pdf"].includes(extension)) return faFilePdf;
    if (["doc", "docx"].includes(extension)) return faFileWord;
    if (["xls", "xlsx", "csv"].includes(extension)) return faFileExcel;
    if (["txt", "text", "md"].includes(extension)) return faFileLines;
    if (["zip", "rar", "7z"].includes(extension)) return faFileArchive;
    if (["shp", "geojson", "kml", "kmz"].includes(extension)) return faDatabase;
    return faFileAlt;
  }, [file.file_name]);

  const isDownloading = downloadingFileId === file.id;

  return (
    <div className="file-card">
      <div className="file-card-icon">
        <FontAwesomeIcon icon={getFileIcon()} />
      </div>
      <div className="file-card-content">
        <h4 className="file-card-title" title={file.title}>
          {file.title || file.file_name?.split("/").pop() || "Untitled"}
        </h4>
        <div className="file-card-type">
          <span className={`type-badge ${file.data_type?.toLowerCase()}`}>
            {file.data_type || "Unknown"}
          </span>
          {file.file_name && (
            <span className="file-name-badge">
              {file.file_name.split("/").pop()}
            </span>
          )}
        </div>
        <div className="file-card-actions">
          <button
            className="card-btn card-btn-view"
            onClick={() => onView(file)}
          >
            <FontAwesomeIcon icon={faEye} className="me-1" />
            {t.view}
          </button>
          <button
            className="card-btn card-btn-download"
            onClick={() => onDownload(file)}
            disabled={isDownloading}
          >
            {isDownloading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin className="me-1" />
                {t.downloading}
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faDownload} className="me-1" />
                {t.download}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

FileCard.displayName = "FileCard";

const DataViewerDownload = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const abortControllerRef = useRef(null);
  const fileContentCache = useRef(new Map());

  const [loading, setLoading] = useState(true);
  const [dataGroup, setDataGroup] = useState(null);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadingFileId, setDownloadingFileId] = useState(null);
  const [showShapefileModal, setShowShapefileModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [previewContent, setPreviewContent] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [hasShapefile, setHasShapefile] = useState(false);
  const [nonShapefileFiles, setNonShapefileFiles] = useState([]);

  const {
    language,
    toggleLanguage,
    t,
    translations: translationsObj,
  } = useTranslations();

  // Set page title
  useEffect(() => {
    document.title = "Data Preview";
  }, []);

  // Optimized translations
  const extendedTranslations = useMemo(
    () => ({
      EN: {
        ...translationsObj.EN,
        dataPreview: "Data Preview",
        back: "Back",
        shapefileDownload: "Download",
        downloadAll: "Download All",
        downloading: "Downloading...",
        view: "View",
        download: "Download",
        files: "Files",
        close: "Close",
        error: "Error",
        preview: "Preview",
        loadingPreview: "Loading preview...",
        showingFirst: "Showing first",
        rows: "rows",
        previewNotSupported: "Preview is not available for this file type",
        cannotViewShapefile:
          "Shapefile cannot be viewed directly in the browser. Please download the file to use it with compatible GIS software.",
        shapefileRestrictionMessage:
          "Shapefiles are not accessible to public users due to data sensitivity and security restrictions.",
        shapefileRestrictionSubmessage:
          "Please contact the authorized organization (Bangladesh Bureau of Statistics) to learn more about accessing shapefile data for official or research purposes.",
        noDataFound: "No data files found",
        errorLoadingData: "Error loading data",
        loading: "Loading data files...",
        restrictedAccess: "Restricted Access",
        previewNotPossible: "Preview not possible",
      },
      BN: {
        ...translationsObj.BN,
        dataPreview: "ডেটা প্রিভিউ",
        back: "পিছনে",
        downloadAll: "সব ডাউনলোড করুন",
        downloading: "ডাউনলোড হচ্ছে...",
        view: "দেখুন",
        download: "ডাউনলোড",
        files: "ফাইল",
        close: "বন্ধ করুন",
        error: "ত্রুটি",
        preview: "প্রিভিউ",
        loadingPreview: "প্রিভিউ লোড হচ্ছে...",
        showingFirst: "প্রথম",
        rows: "সারি দেখানো হচ্ছে",
        previewNotSupported: "এই ফাইল টাইপের জন্য প্রিভিউ উপলব্ধ নয়",
        cannotViewShapefile:
          "শেপফাইল ব্রাউজারে সরাসরি দেখা সম্ভব নয়। অনুগ্রহ করে ফাইলটি ডাউনলোড করুন এবং উপযুক্ত জিআইএস সফ্টওয়্যার ব্যবহার করুন।",
        shapefileRestrictionMessage:
          "ডেটা সংবেদনশীলতা এবং নিরাপত্তা বিধিনিষেধের কারণে শেপফাইল ডেটা সর্বসাধারণের জন্য উন্মুক্ত নয়।",
        shapefileRestrictionSubmessage:
          "অনুগ্রহ করে অনুমোদিত সংস্থার (বাংলাদেশ পরিসংখ্যান ব্যুরো) সাথে যোগাযোগ করুন সরকারি বা গবেষণার উদ্দেশ্যে শেপফাইল ডেটা অ্যাক্সেস সম্পর্কে আরও জানতে।",
        noDataFound: "কোন ডেটা ফাইল পাওয়া যায়নি",
        errorLoadingData: "ডেটা লোড করতে ত্রুটি",
        loading: "ডেটা ফাইল লোড হচ্ছে...",
        restrictedAccess: "সীমাবদ্ধ প্রবেশাধিকার",
        previewNotPossible: "প্রিভিউ সম্ভব নয়",
      },
    }),
    [translationsObj],
  );

  const t_extended = extendedTranslations[language];

  // Helper function to read file content for preview with caching
  const readFileContent = useCallback(async (file) => {
    const cacheKey = file.id;

    // Check cache first
    if (fileContentCache.current.has(cacheKey)) {
      return fileContentCache.current.get(cacheKey);
    }

    const extension = file.file_name?.split(".").pop()?.toLowerCase() || "";

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}${file.data_storage_url}`,
      );
      const blob = await response.blob();
      let content = null;

      // Handle Excel files
      if (["xlsx", "xls", "xlsm"].includes(extension)) {
        const arrayBuffer = await blob.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(firstSheet, {
          header: 1,
          defval: "",
        });
        content = data.slice(0, 101); // First 100 rows + header
      }
      // Handle CSV files
      else if (extension === "csv") {
        const text = await blob.text();
        const rows = text.split("\n").map((row) => row.split(","));
        content = rows.slice(0, 101);
      }
      // Handle Word and Text files
      else if (["doc", "docx", "txt", "text", "md"].includes(extension)) {
        content = await blob.text();
      }

      // Store in cache
      if (content) {
        fileContentCache.current.set(cacheKey, content);
      }

      return content;
    } catch (error) {
      console.error("Error reading file content:", error);
      return null;
    }
  }, []);

  // Separate shapefiles and non-shapefiles
  useEffect(() => {
    if (files.length > 0) {
      const shapefiles = files.filter(
        (file) => file.data_type?.toLowerCase() === "shape",
      );
      const nonShapefiles = files.filter(
        (file) => file.data_type?.toLowerCase() !== "shape",
      );
      setHasShapefile(shapefiles.length > 0);
      setNonShapefileFiles(nonShapefiles);
    }
  }, [files]);

  // View file handler with preview modal
  const handleViewFile = useCallback(
    async (file) => {
      // Check if it's a shapefile
      if (file.data_type?.toLowerCase() === "shape") {
        setErrorMessage(t_extended.shapefileRestrictionMessage);
        setShowErrorModal(true);
        return;
      }

      if (!file.data_storage_url) {
        setErrorMessage("File URL not available");
        setShowErrorModal(true);
        return;
      }

      const extension = file.file_name?.split(".").pop()?.toLowerCase() || "";
      const isImage = [
        "jpg",
        "jpeg",
        "png",
        "gif",
        "webp",
        "bmp",
        "svg",
      ].includes(extension);
      const isPDF = extension === "pdf";
      const isExcel = ["xlsx", "xls", "xlsm"].includes(extension);
      const isCSV = extension === "csv";
      const isWord = ["doc", "docx"].includes(extension);
      const isText = ["txt", "text", "md"].includes(extension);

      // For images and PDFs, open directly in browser
      if (isImage || isPDF) {
        const fileUrl = `${import.meta.env.VITE_API_BASE_URL}${file.data_storage_url}`;
        window.open(fileUrl, "_blank");
        return;
      }

      // For Excel, CSV, Word, Text files - show preview modal
      if (isExcel || isCSV || isWord || isText) {
        setPreviewFile(file);
        setPreviewLoading(true);
        setShowPreviewModal(true);

        const content = await readFileContent(file);
        setPreviewContent(content);
        setPreviewLoading(false);
        return;
      }

      // For other file types, show message
      setErrorMessage(
        "Preview is not available for this file type. Please download to view.",
      );
      setShowErrorModal(true);
    },
    [t_extended.shapefileRestrictionMessage, readFileContent],
  );

  // Single file download handler
  const handleDownloadFile = useCallback(async (file) => {
    if (!file.id) return;

    if (file.data_type?.toLowerCase() === "shape") {
      setShowShapefileModal(true);
      return;
    }

    performFileDownload(file);
  }, []);

  const performFileDownload = useCallback(async (file) => {
    setDownloadingFileId(file.id);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/data/download/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ids: [file.id],
            title: file.title || file.file_name || "download",
          }),
        },
      );

      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const fileName =
        file.file_name?.split("/").pop() || `${file.title || "file"}.zip`;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      setErrorMessage("Failed to download file. Please try again.");
      setShowErrorModal(true);
    } finally {
      setDownloadingFileId(null);
    }
  }, []);

  // Download all non-shapefile files
  const handleDownloadAll = useCallback(async () => {
    if (!nonShapefileFiles.length) return;
    performDownloadAll();
  }, [nonShapefileFiles]);

  // Download shapefile (all files including shapefiles)
  const handleShapefileDownload = useCallback(async () => {
    if (!files.length) return;
    setDownloading(true);

    try {
      const ids = files.map((file) => file.id);
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/data/download/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ids: ids,
            title: dataGroup?.title || "data_files",
          }),
        },
      );

      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${dataGroup?.title || "data_files"}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download all error:", err);
      setErrorMessage("Failed to download files. Please try again.");
      setShowErrorModal(true);
    } finally {
      setDownloading(false);
    }
  }, [files, dataGroup]);

  const performDownloadAll = useCallback(async () => {
    setDownloading(true);

    try {
      const ids = nonShapefileFiles.map((file) => file.id);
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/data/download/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ids: ids,
            title: dataGroup?.title || "data_files",
          }),
        },
      );

      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${dataGroup?.title || "data_files"}_non_shapefiles.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download all error:", err);
      setErrorMessage("Failed to download files. Please try again.");
      setShowErrorModal(true);
    } finally {
      setDownloading(false);
    }
  }, [nonShapefileFiles, dataGroup]);

  // Fetch data
  const fetchDataRecord = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const langParam = language === "EN" ? "en" : "bn";
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/data/view/?lang=${langParam}`,
        { signal: abortControllerRef.current.signal },
      );

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const result = await response.json();

      let foundGroup = null;
      const targetId = parseInt(id);

      for (const group of result.data) {
        const record = group.records.find((r) => r.id === targetId);
        if (record) {
          foundGroup = {
            ...group,
            records: group.records.map((r) => ({
              ...r,
              contributor: group.contributor,
              title: r.title || group.title,
              data_type: group.data_type,
            })),
          };
          break;
        }
      }

      if (!foundGroup) throw new Error("Data record not found");

      setDataGroup(foundGroup);
      setFiles(foundGroup.records);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Error fetching data record:", error);
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }, [language, id]);

  const handleBack = useCallback(() => {
    navigate("/data-viewer");
  }, [navigate]);

  useEffect(() => {
    fetchDataRecord();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      // Clear cache on unmount
      fileContentCache.current.clear();
    };
  }, [fetchDataRecord]);

  return (
    <div className="data-viewer-download-page">
      <NavbarPagesHeader
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translationsObj}
      />

      <div className="data-viewer-download-main-content">
        <div className="container px-4 py-4">
          {/* Header - Title only */}
          <div className="page-header" style={{ marginTop: 72 }}>
            <div className="header-left">
              <h3 className="fw-bold mb-0">{t_extended.dataPreview}</h3>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="error-state">
              <div className="error-icon">
                <FontAwesomeIcon icon={faExclamationTriangle} />
              </div>
              <h3>{t_extended.errorLoadingData}</h3>
              <p>{error}</p>
              <button className="retry-btn" onClick={fetchDataRecord}>
                Retry
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>{t_extended.loading}</p>
            </div>
          )}

          {/* Files Grid Container with buttons inside */}
          {!loading && files.length > 0 && (
            <div
              className="files-grid-container"
              style={{
                border: "1px solid #e0e0e0",
                borderRadius: "5px",
                padding: "24px",
                backgroundColor: "#ffffff",
              }}
            >
              {/* Container Header with Back and Download All buttons */}
              <div
                className="container-header"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "24px",
                  paddingBottom: "16px",
                  borderBottom: "1px solid #e9ecef",
                }}
              >
                <div className="container-header-left"></div>
                <div
                  className="container-header-actions"
                  style={{
                    display: "flex",
                    gap: "12px",
                  }}
                >
                  <button
                    className="btn-view-details btn-back"
                    onClick={handleBack}
                  >
                    <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                    {t_extended.back}
                  </button>
                  {nonShapefileFiles.length > 1 && (
                    <button
                      className="btn-view-details btn-download-all"
                      onClick={handleDownloadAll}
                      disabled={downloading}
                    >
                      {downloading ? (
                        <>
                          <FontAwesomeIcon
                            icon={faSpinner}
                            spin
                            className="me-1"
                          />
                          {t_extended.downloading}
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon
                            icon={faFileArchive}
                            className="me-1"
                          />
                          {t_extended.downloadAll}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="files-grid">
                {/* Show Shapefile Card if shapefiles exist */}
                {hasShapefile && (
                  <ShapefileCard
                    onDownload={handleShapefileDownload}
                    t={t_extended}
                    downloading={downloading}
                  />
                )}

                {/* Show Non-Shapefile Cards */}
                {nonShapefileFiles.map((file) => (
                  <FileCard
                    key={file.id}
                    file={file}
                    onView={handleViewFile}
                    onDownload={handleDownloadFile}
                    t={t_extended}
                    downloadingFileId={downloadingFileId}
                  />
                ))}
              </div>
            </div>
          )}

          {/* No Data State */}
          {!loading && files.length === 0 && !error && (
            <div className="no-data-state">
              <div className="no-data-icon">
                <FontAwesomeIcon icon={faFileAlt} />
              </div>
              <h3>{t_extended.noDataFound}</h3>
              <button className="back-btn-large" onClick={handleBack}>
                <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
                {t_extended.back}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* File Preview Modal */}
      <FilePreviewModal
        isOpen={showPreviewModal}
        onClose={() => {
          setShowPreviewModal(false);
          setPreviewFile(null);
          setPreviewContent(null);
        }}
        file={previewFile}
        fileContent={previewContent}
        loading={previewLoading}
        language={language}
        translations={extendedTranslations}
      />

      {/* Shapefile Restriction Modal */}
      <ShapefileRestrictionModal
        isOpen={showShapefileModal}
        onClose={() => setShowShapefileModal(false)}
        language={language}
        translations={extendedTranslations}
      />

      {/* Error Message Modal */}
      <ErrorMessageModal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        message={errorMessage}
        language={language}
        translations={extendedTranslations}
      />

      <PagesFooter
        language={language}
        toggleLanguage={toggleLanguage}
        translations={translationsObj}
      />

      <style jsx>{`
        .data-viewer-download-page {
          min-height: 100vh;
          background-color: #f8f9fa;
        }

        .data-viewer-download-main-content {
          background-color: white;
          min-height: calc(100vh - 200px);
        }

        /* Page Header */
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .file-count-badge {
          background: #e9ecef;
          color: #495057;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 500;
        }

        .header-actions {
          display: flex;
          gap: 12px;
        }

        /* Container Header */
        .container-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e9ecef;
        }

        .container-header-left {
          display: flex;
          align-items: center;
        }

        .container-header-actions {
          display: flex;
          gap: 12px;
        }

        /* Button Styles */
        .btn-view-details {
          background-color: #008080;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .btn-view-details:hover:not(:disabled) {
          background-color: #006666;
          transform: translateY(-2px);
          box-shadow: 0 2px 8px rgba(0, 128, 128, 0.3);
        }

        .btn-view-details:disabled {
          background-color: #6c757d;
          cursor: not-allowed;
          opacity: 0.65;
        }

        .btn-back {
          background-color: #6c757d;
        }

        .btn-back:hover:not(:disabled) {
          background-color: #5a6268;
        }

        .btn-download-all {
          background-color: #28a745;
        }

        .btn-download-all:hover:not(:disabled) {
          background-color: #218838;
        }

        /* Files Grid */
        .files-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 24px;
          margin-top: 8px;
        }

        /* File Card Styles */
        .file-card {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }

        .file-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
          border-color: #008080;
        }

        .file-card-icon {
          font-size: 3rem;
          text-align: center;
          padding: 24px 20px 16px;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-bottom: 1px solid #e9ecef;
          color: #008080;
          position: relative;
        }

        /* Shapefile specific styles */
        .shapefile-icon-overlay {
          position: relative;
        }

        .preview-not-possible-badge {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: rgba(0, 0, 0, 0.85);
          color: white;
          font-size: 1.25rem;
          font-weight: 500;
          padding: 48px 144px;
          border-radius: 4px;
          white-space: nowrap;
          z-index: 1;
          pointer-events: none;
        }

        .shapefile-card .file-card-icon {
          position: relative;
          opacity: 0.7;
        }

        .file-card-content {
          padding: 20px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .file-card-title {
          margin: 0 0 8px 0;
          color: #333;
          font-size: 1rem;
          font-weight: 600;
          line-height: 1.4;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .file-card-description {
          color: #666;
          font-size: 0.85rem;
          line-height: 1.5;
          margin: 0 0 12px 0;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .file-card-type {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }

        .type-badge {
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 500;
          text-transform: capitalize;
        }

        .type-badge.raster {
          background: #17a2b8;
          color: white;
        }

        .type-badge.tabular {
          background: #28a745;
          color: white;
        }

        .type-badge.document {
          background: #ffc107;
          color: #333;
        }

        .type-badge.shape {
          background: #fd7e14;
          color: white;
        }

        .type-badge.image {
          background: #6f42c1;
          color: white;
        }

        .file-name-badge {
          background: #e9ecef;
          color: #495057;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 500;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 150px;
        }

        .file-card-actions {
          display: flex;
          gap: 10px;
          margin-top: auto;
        }

        .card-btn {
          flex: 1;
          padding: 8px 12px;
          border: none;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }

        .card-btn-view {
          background-color: #17a2b8;
          color: white;
        }

        .card-btn-view:hover {
          background-color: #138496;
          transform: translateY(-1px);
        }

        .card-btn-download {
          background-color: #008080;
          color: white;
        }

        .card-btn-download:hover:not(:disabled) {
          background-color: #006666;
          transform: translateY(-1px);
        }

        .card-btn-download:disabled {
          background-color: #6c757d;
          cursor: not-allowed;
          opacity: 0.65;
        }

        .shapefile-download-btn {
          background-color: #fd7e14;
        }

        .shapefile-download-btn:hover:not(:disabled) {
          background-color: #e86c0a;
        }

        /* Preview Modal - Larger Width and Smaller Height */
        .preview-modal-overlay {
          z-index: 10000;
        }

        .preview-modal-content {
          max-width: 95vw;
          width: 1400px;
          max-height: 80vh;
          height: auto;
          display: flex;
          flex-direction: column;
        }

        .preview-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 24px;
          border-bottom: 1px solid #e9ecef;
        }

        .preview-modal-header h3 {
          margin: 0;
          font-size: 1.1rem;
          color: #333;
        }

        .preview-modal-body {
          flex: 1;
          overflow: auto;
          padding: 20px;
          min-height: 300px;
          max-height: calc(80vh - 120px);
        }

        .preview-modal-footer {
          padding: 12px 24px;
          border-top: 1px solid #e9ecef;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }

        .preview-image-container {
          text-align: center;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 300px;
        }

        .preview-image {
          max-width: 100%;
          max-height: 60vh;
          object-fit: contain;
        }

        .preview-pdf-container {
          width: 100%;
          height: 60vh;
        }

        .preview-pdf {
          width: 100%;
          height: 100%;
          border: none;
        }

        .preview-table-container {
          overflow: auto;
          max-height: 60vh;
        }

        .preview-table-wrapper {
          overflow-x: auto;
        }

        .preview-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
        }

        .preview-table td {
          border: 1px solid #e9ecef;
          padding: 8px 12px;
          color: #333;
        }

        .preview-truncate-message {
          margin-top: 12px;
          padding: 8px;
          background: #f8f9fa;
          text-align: center;
          color: #666;
          font-size: 0.85rem;
        }

        .preview-text-container {
          max-height: 60vh;
          overflow: auto;
        }

        .preview-text-content {
          padding: 16px;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .preview-text-content p {
          margin: 0 0 12px 0;
          line-height: 1.6;
        }

        .preview-text {
          white-space: pre-wrap;
          word-wrap: break-word;
          font-family: monospace;
          font-size: 0.85rem;
          line-height: 1.5;
          margin: 0;
        }

        .preview-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 300px;
        }

        .loading-spinner-small {
          width: 40px;
          height: 40px;
          border: 3px solid #f0f0f0;
          border-left: 3px solid #008080;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin-bottom: 15px;
        }

        .preview-not-supported {
          text-align: center;
          padding: 60px 20px;
        }

        .not-supported-icon {
          font-size: 4rem;
          color: #6c757d;
          margin-bottom: 20px;
        }

        /* States */
        .error-state,
        .loading-state,
        .no-data-state {
          text-align: center;
          padding: 60px 20px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          margin: 20px 0;
        }

        .error-icon,
        .no-data-icon {
          font-size: 3rem;
          color: #dc3545;
          margin-bottom: 15px;
        }

        .no-data-icon {
          color: #6c757d;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f0f0f0;
          border-left: 3px solid #008080;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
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

        .retry-btn,
        .back-btn-large {
          background: #008080;
          color: white;
          border: none;
          padding: 10px 25px;
          border-radius: 6px;
          font-weight: 500;
          cursor: pointer;
          margin-top: 15px;
          transition: all 0.3s ease;
        }

        .retry-btn:hover,
        .back-btn-large:hover {
          background: #006666;
          transform: translateY(-1px);
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 20px;
        }

        .modal-content {
          background: white;
          border-radius: 12px;
          max-width: 500px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          animation: modalFadeIn 0.2s ease;
          position: relative;
        }

        .error-modal {
          border-top: 4px solid #dc3545;
        }

        @keyframes modalFadeIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .modal-header {
          padding: 24px 24px 16px;
          text-align: center;
          border-bottom: 1px solid #e9ecef;
          position: relative;
        }

        .error-header {
          border-bottom-color: #dc3545;
        }

        .modal-close {
          position: absolute;
          top: 16px;
          right: 16px;
          background: none;
          border: none;
          font-size: 1.2rem;
          cursor: pointer;
          color: #999;
          transition: color 0.2s ease;
          padding: 4px;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }

        .modal-close:hover {
          color: #333;
          background: #f0f0f0;
        }

        .modal-icon {
          font-size: 3rem;
          margin-bottom: 12px;
        }

        .error-icon-modal {
          color: #dc3545;
        }

        .modal-header h3 {
          margin: 0;
          color: #333;
          font-size: 1.3rem;
        }

        .modal-body {
          padding: 24px;
        }

        .modal-message {
          color: #333;
          font-size: 1rem;
          line-height: 1.6;
          margin: 0;
          text-align: center;
        }

        .modal-submessage {
          color: #666;
          font-size: 0.9rem;
          line-height: 1.6;
          margin: 16px 0 0 0;
          text-align: center;
        }

        .modal-footer {
          padding: 16px 24px 24px;
          display: flex;
          gap: 12px;
          justify-content: center;
          border-top: 1px solid #e9ecef;
        }

        .modal-btn {
          padding: 10px 24px;
          border-radius: 6px;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          border: none;
          transition: all 0.2s ease;
        }

        .modal-btn-primary {
          background: #008080;
          color: white;
        }

        .modal-btn-primary:hover {
          background: #006666;
          transform: translateY(-1px);
        }

        .modal-btn-secondary {
          background: #f8f9fa;
          color: #333;
          border: 1px solid #ddd;
        }

        .modal-btn-secondary:hover {
          background: #e9ecef;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .preview-not-possible-badge {
            padding: 24px 72px;
            font-size: 0.65rem;
          }
        }

        @media (max-width: 768px) {
          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .header-actions {
            width: 100%;
          }

          .btn-view-details {
            flex: 1;
            justify-content: center;
          }

          .files-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .preview-modal-content {
            max-width: 95vw;
            width: 95vw;
            max-height: 85vh;
          }

          .preview-modal-body {
            max-height: calc(85vh - 100px);
          }

          .preview-table {
            font-size: 0.7rem;
          }

          .preview-table td {
            padding: 4px 6px;
          }

          .modal-footer {
            flex-direction: column;
          }

          .modal-btn {
            width: 100%;
          }

          .preview-image {
            max-height: 50vh;
          }

          .preview-pdf-container {
            height: 50vh;
          }

          .preview-not-possible-badge {
            padding: 12px 36px;
            font-size: 0.6rem;
            white-space: normal;
            text-align: center;
            min-width: 150px;
          }

          .container-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
          }

          .container-header-actions {
            width: 100%;
          }

          .container-header-actions .btn-view-details {
            flex: 1;
            justify-content: center;
          }
        }

        /* Small mobile devices */
        @media (max-width: 480px) {
          .preview-not-possible-badge {
            padding: 8px 20px;
            font-size: 0.55rem;
            min-width: 120px;
          }
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .files-grid {
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          }

          .preview-modal-content {
            width: 90vw;
            max-width: 90vw;
          }
        }
      `}</style>
    </div>
  );
};

// Keep the ShapefileRestrictionModal component for download restrictions
const ShapefileRestrictionModal = memo(
  ({ isOpen, onClose, language, translations }) => {
    const t = translations[language];

    if (!isOpen) return null;

    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div className="modal-icon">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <button className="modal-close" onClick={onClose}>
              <FontAwesomeIcon icon={faTimes} />
            </button>
            <h3>{t.restrictedAccess}</h3>
          </div>
          <div className="modal-body">
            <p className="modal-message">{t.shapefileRestrictionMessage}</p>
            <p className="modal-submessage">
              {t.shapefileRestrictionSubmessage}
            </p>
          </div>
          <div className="modal-footer">
            <button className="modal-btn modal-btn-primary" onClick={onClose}>
              {t.close}
            </button>
          </div>
        </div>
      </div>
    );
  },
);

ShapefileRestrictionModal.displayName = "ShapefileRestrictionModal";

export default DataViewerDownload;
