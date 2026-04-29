import { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useAuthRedirect from "../../hooks/authRedirect";
import { useAuth } from "../../contexts/AuthContext";
import {
  faDownload,
  faFileExcel,
  faFileAlt,
  faInfoCircle,
  faUpload,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";

export default function EntryMetadata() {
  const [error, setError] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);
  const { currentUser } = useAuth();
  const [username, setUsername] = useState("");

  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    quality_and_extend: "",
    completeness: "",
    dataset_history: "",
    production_purpose: "",
    process_description: "",
    dataset_type: "",
    dataset_language: "",
    additional_information: "",
  });

  //Redirect user if not authenticated
  useAuthRedirect();

  useEffect(() => {
    document.title = "Entry Metadata";
  }, []);

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

  // Function to download CSV template
  const handleDownloadExcel = () => {
    setDownloadLoading(true);
    setError(null);

    try {
      const headers = [
        "Title",
        "Abstract",
        "Quality and Extend",
        "Completeness",
        "History of the Dataset",
        "Purpose of Production",
        "Process Description",
        "Type of Dataset",
        "Dataset Language",
        "Additional Information",
      ];

      // Create CSV rows array
      const csvRows = [];

      // Add headers
      csvRows.push(headers.join(","));

      // An example row to guide users
      const exampleRow = [
        '"Sample Dataset Title"',
        '"This is a sample abstract describing the dataset content and purpose"',
        '"Quality: High accuracy, 95% confidence level. Extend: Covers the entire study area"',
        '"Complete dataset with all required attributes filled"',
        '"Dataset created in 2024, updated quarterly"',
        '"For research and analysis purposes"',
        '"Data collected through field surveys and remote sensing"',
        '"Vector Data"',
        '"English"',
        '"This is an example row. Replace with actual data and remove this row"',
      ];
      csvRows.push(exampleRow.join(","));

      // An empty row template for users to fill
      const emptyRow = [
        '""',
        '""',
        '""',
        '""',
        '""',
        '""',
        '""',
        '""',
        '""',
        '""',
      ];
      csvRows.push(emptyRow.join(","));

      const csvContent = csvRows.join("\n");

      // Create and trigger download
      const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "metadata_template.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading CSV:", error);
      setError("Failed to download CSV template");
    } finally {
      setDownloadLoading(false);
    }
  };

  // Function to parse CSV file
  const parseCSV = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const csvText = event.target.result;
          const lines = csvText.split(/\r?\n/);

          if (lines.length < 2) {
            reject(
              new Error(
                "CSV file must contain at least headers and one data row",
              ),
            );
            return;
          }

          // Parse headers
          const headers = lines[0].split(",").map((header) =>
            header
              .replace(/^["']|["']$/g, "")
              .trim()
              .toLowerCase(),
          );

          // Expected headers mapping
          const expectedHeaders = [
            "title",
            "abstract",
            "quality and extend",
            "completeness",
            "history of the dataset",
            "purpose of production",
            "process description",
            "type of dataset",
            "dataset language",
            "additional information",
          ];

          // Validate headers
          const missingHeaders = expectedHeaders.filter(
            (expected) => !headers.includes(expected),
          );

          if (missingHeaders.length > 0) {
            reject(
              new Error(
                `Missing required columns: ${missingHeaders.join(", ")}`,
              ),
            );
            return;
          }

          // Parse data rows
          const metadataList = [];
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue; // Skip empty lines

            // Parse CSV line handling quoted fields
            const values = [];
            let currentValue = "";
            let inQuotes = false;

            for (let j = 0; j < line.length; j++) {
              const char = line[j];

              if (char === '"') {
                inQuotes = !inQuotes;
              } else if (char === "," && !inQuotes) {
                values.push(currentValue.trim());
                currentValue = "";
              } else {
                currentValue += char;
              }
            }
            values.push(currentValue.trim());

            // Clean up values (remove quotes)
            const cleanedValues = values.map((val) =>
              val.replace(/^["']|["']$/g, "").trim(),
            );

            // Map values to metadata object
            const metadata = {};
            expectedHeaders.forEach((header, index) => {
              const value = cleanedValues[index] || "";
              metadata[header.replace(/ /g, "_")] = value;
            });

            // Only add if at least title is present
            if (metadata.title) {
              metadataList.push(metadata);
            }
          }

          if (metadataList.length === 0) {
            reject(new Error("No valid data rows found in CSV file"));
            return;
          }

          resolve(metadataList);
        } catch (error) {
          reject(new Error(`Error parsing CSV: ${error.message}`));
        }
      };

      reader.onerror = () => {
        reject(new Error("Error reading file"));
      };

      reader.readAsText(file, "UTF-8");
    });
  };

  // Function to upload CSV data to backend
  const uploadMetadataToBackend = async (metadataList) => {
    const results = {
      success: [],
      failed: [],
    };

    for (let i = 0; i < metadataList.length; i++) {
      const metadata = metadataList[i];

      try {
        const response = await fetch(`${API_BASE_URL}/entry_metadata/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({
            title: metadata.title || "",
            abstract: metadata.abstract || "",
            quality_and_extend: metadata.quality_and_extend || "",
            completeness: metadata.completeness || "",
            dataset_history: metadata.dataset_history || "",
            production_purpose: metadata.production_purpose || "",
            process_description: metadata.process_description || "",
            dataset_type: metadata.dataset_type || "",
            dataset_language: metadata.dataset_language || "",
            additional_information: metadata.additional_information || "",
            submitted_by: currentUser?.username || username,
            user_role: currentUser?.user_role,
          }),
        });

        const result = await response.json();

        if (response.ok) {
          results.success.push({
            title: metadata.title,
            id: result.id,
          });
        } else {
          results.failed.push({
            title: metadata.title,
            error: result.message || "Unknown error",
          });
        }
      } catch (error) {
        results.failed.push({
          title: metadata.title,
          error: error.message,
        });
      }

      // Update progress
      const progress = Math.round(((i + 1) / metadataList.length) * 100);
      setUploadProgress(progress);
    }

    return results;
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file first");
      return;
    }

    setUploadLoading(true);
    setError(null);
    setUploadProgress(0);

    try {
      // Parse CSV file
      const metadataList = await parseCSV(selectedFile);

      // Upload each metadata record to backend
      const results = await uploadMetadataToBackend(metadataList);

      // Show results summary
      const successCount = results.success.length;
      const failedCount = results.failed.length;

      let message = `Upload completed!\n\n✅ Successfully uploaded: ${successCount} record(s)\n`;
      if (failedCount > 0) {
        message += `❌ Failed: ${failedCount} record(s)\n\nFailed records:\n`;
        results.failed.forEach((failed) => {
          message += `- "${failed.title}": ${failed.error}\n`;
        });
      }

      alert(message);

      if (successCount > 0) {
        handleCloseUploadModal();
      }
    } catch (error) {
      console.error("Error uploading CSV:", error);
      setError(error.message || "An error occurred while uploading the file");
    } finally {
      setUploadLoading(false);
    }
  };

  const handleUploadExcel = () => {
    setShowUploadModal(true);
  };

  const handleCloseUploadModal = () => {
    setShowUploadModal(false);
    setSelectedFile(null);
    setUploadProgress(0);
    setError(null);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check if file is CSV
      if (!file.name.toLowerCase().endsWith(".csv")) {
        setError("Please select a CSV file");
        return;
      }

      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB");
        return;
      }

      setSelectedFile(file);
      setError(null);
    }
  };

  const handleUploadForm = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError(null);

    console.log("Username is:", currentUser?.username);
    console.log("User role is:", currentUser?.user_role);

    try {
      const response = await fetch(`${API_BASE_URL}/entry_metadata/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({
          ...formData,
          submitted_by: currentUser?.username,
          user_role: currentUser?.user_role,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create metadata");
      }

      // Success
      setShowModal(false);
      alert("Metadata submitted successfully!");

      // Reset form
      setFormData({
        title: "",
        abstract: "",
        quality_and_extend: "",
        completeness: "",
        dataset_history: "",
        production_purpose: "",
        process_description: "",
        dataset_type: "",
        dataset_language: "",
        additional_information: "",
      });
    } catch (error) {
      console.error("Error submitting metadata:", error);
      setError(error.message || "An error occurred while submitting metadata");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 mt-2 border-bottom">
        <h1 className="h2" style={{ marginBottom: 0 }}>
          Metadata Management
        </h1>
      </div>

      <div className="row">
        {/* Action Buttons Card */}
        <div className="col-12 mb-4">
          <div className="card shadow-sm dashboard-card">
            <div className="card-body">
              <h5 className="card-title d-flex align-items-center">
                <FontAwesomeIcon
                  icon={faInfoCircle}
                  className="me-2 text-teal"
                />
                Metadata Management
              </h5>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <div className="row g-3 mt-auto">
                {/* Upload by Form Button */}
                <div className="col-md-4 col-sm-6 col-12">
                  <div className="d-flex flex-column align-items-center text-center h-100">
                    <button
                      className="btn btn-teal w-100 d-flex align-items-center justify-content-center py-3 flex-grow-1"
                      onClick={handleUploadForm}
                      style={{ borderRadius: "10px", gap: "8px" }}
                    >
                      <FontAwesomeIcon icon={faFileAlt} size="lg" />
                      <span>Upload by Form</span>
                    </button>
                    <p className="text-muted mt-2 small">
                      Submit metadata through ISO standard format
                    </p>
                  </div>
                </div>

                {/* Upload Excel/CSV Button */}
                <div className="col-md-4 col-sm-6 col-12">
                  <div className="d-flex flex-column align-items-center text-center h-100">
                    <button
                      className={`btn w-100 d-flex align-items-center justify-content-center py-3 flex-grow-1 ${uploadLoading ? "btn-secondary" : "btn-teal"
                        }`}
                      onClick={handleUploadExcel}
                      disabled={uploadLoading}
                      style={{ borderRadius: "10px", gap: "8px" }}
                    >
                      {uploadLoading ? (
                        <div
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                        >
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      ) : (
                        <FontAwesomeIcon icon={faFileExcel} size="lg" />
                      )}
                      <span>Upload CSV File</span>
                    </button>
                    <p className="text-muted mt-2 small">
                      Upload metadata via CSV file
                    </p>
                  </div>
                </div>

                {/* Download Excel/CSV Button */}
                <div className="col-md-4 col-sm-6 col-12">
                  <div className="d-flex flex-column align-items-center text-center h-100">
                    <button
                      className={`btn w-100 d-flex align-items-center justify-content-center py-3 flex-grow-1 ${downloadLoading ? "btn-secondary" : "btn-teal"
                        }`}
                      onClick={handleDownloadExcel}
                      disabled={downloadLoading}
                      style={{ borderRadius: "10px", gap: "8px" }}
                    >
                      {downloadLoading ? (
                        <div
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                        >
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      ) : (
                        <FontAwesomeIcon icon={faDownload} size="lg" />
                      )}
                      <span>Download CSV Format</span>
                    </button>
                    <p className="text-muted mt-2 small">
                      Download template for metadata entry
                    </p>
                  </div>
                </div>
              </div>

              <hr></hr>

              <h5 className="card-title d-flex align-items-center mt-4">
                <FontAwesomeIcon
                  icon={faInfoCircle}
                  className="me-2 text-teal"
                />
                Metadata Guidelines
              </h5>

              <div className="row h-100">
                <div className="col-md-6 d-flex flex-column mb-3 mb-md-0">
                  <h6 className="text-primary mb-3">
                    <FontAwesomeIcon icon={faFileExcel} className="me-2" />
                    File Format Requirements
                  </h6>
                  <ul className="list-unstyled flex-grow-1">
                    <li className="mb-2">
                      <span className="text-teal">•</span> CSV files only (.csv
                      format)
                    </li>
                    <li className="mb-2">
                      <span className="text-teal">•</span> UTF-8 encoding
                      required
                    </li>
                    <li className="mb-2">
                      <span className="text-teal">•</span> Maximum file size:
                      10MB
                    </li>
                    <li className="mb-2">
                      <span className="text-teal">•</span> Follow the template
                      structure
                    </li>
                  </ul>
                </div>
                <div className="col-md-6 d-flex flex-column">
                  <h6 className="text-primary mb-3">
                    <FontAwesomeIcon icon={faFileAlt} className="me-2" />
                    Required Fields
                  </h6>
                  <ul className="list-unstyled flex-grow-1">
                    <li className="mb-2">
                      <span className="text-teal">•</span> Title (max 255
                      characters)
                    </li>
                    <li className="mb-2">
                      <span className="text-teal">•</span> Abstract
                    </li>
                    <li className="mb-2">
                      <span className="text-teal">•</span> Quality and Extend
                    </li>
                    <li className="mb-2">
                      <span className="text-teal">•</span> Completeness
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CSV Upload Modal */}
      {showUploadModal && (
        <div
          className="modal fade show d-block"
          id="csvUploadModal"
          tabIndex="-1"
          role="dialog"
          aria-labelledby="csvUploadModalTitle"
          aria-hidden="true"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-md"
            role="document"
          >
            <div className="modal-content">
              <div className="modal-header bg-teal text-white d-flex justify-content-between align-items-center">
                <h5 className="modal-title" id="csvUploadModalTitle">
                  <FontAwesomeIcon icon={faUpload} className="me-2" />
                  Upload CSV File
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={handleCloseUploadModal}
                  aria-label="Close"
                  disabled={uploadLoading}
                ></button>
              </div>
              <div className="modal-body">
                {/* Error message inside modal */}
                {error && (
                  <div
                    className="alert alert-danger alert-dismissible fade show"
                    role="alert"
                  >
                    {error}
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setError(null)}
                      disabled={uploadLoading}
                    ></button>
                  </div>
                )}

                <div className="file-upload-area">
                  <div className="text-center mb-4">
                    <FontAwesomeIcon
                      icon={faFileExcel}
                      size="3x"
                      className="text-teal mb-3"
                    />
                    <h6>Select CSV File to Upload</h6>
                    <p className="text-muted small">
                      Supported format: CSV, Max size: 10MB
                    </p>
                  </div>

                  <div className="file-drop-zone">
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="file-input"
                      accept=".csv"
                      onChange={handleFileSelect}
                      disabled={uploadLoading}
                    />
                    <div className="file-drop-content">
                      {selectedFile ? (
                        <div className="selected-file">
                          <FontAwesomeIcon
                            icon={faFileExcel}
                            className="text-success me-2"
                          />
                          <span className="file-name">{selectedFile.name}</span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger ms-2"
                            onClick={() => setSelectedFile(null)}
                            disabled={uploadLoading}
                          >
                            <FontAwesomeIcon icon={faTimes} />
                          </button>
                        </div>
                      ) : (
                        <div className="file-drop-placeholder">
                          <FontAwesomeIcon icon={faUpload} className="me-2" />
                          Drag & drop your CSV file here or click to browse
                        </div>
                      )}
                    </div>
                  </div>

                  {uploadProgress > 0 && (
                    <div className="upload-progress mt-3">
                      <div className="progress">
                        <div
                          className="progress-bar progress-bar-striped progress-bar-animated"
                          role="progressbar"
                          style={{ width: `${uploadProgress}%` }}
                          aria-valuenow={uploadProgress}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        >
                          {uploadProgress}%
                        </div>
                      </div>
                      <small className="text-muted">Uploading...</small>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCloseUploadModal}
                  disabled={uploadLoading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`btn ${uploadLoading ? "btn-secondary" : "btn-teal"
                    }`}
                  onClick={handleFileUpload}
                  disabled={!selectedFile || uploadLoading}
                >
                  {uploadLoading ? (
                    <>
                      <div
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      >
                        <span className="visually-hidden">Uploading...</span>
                      </div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faUpload} className="me-2" />
                      Upload File
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Metadata Form Modal */}
      {showModal && (
        <div
          className="modal fade show d-block"
          id="metadataModal"
          tabIndex="-1"
          role="dialog"
          aria-labelledby="metadataModalTitle"
          aria-hidden="true"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-lg"
            role="document"
          >
            <div className="modal-content">
              <div className="modal-header bg-teal text-white d-flex justify-content-between align-items-center">
                <h5 className="modal-title" id="metadataModalTitle">
                  <FontAwesomeIcon icon={faFileAlt} className="me-2" />
                  Upload Metadata
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={handleCloseModal}
                  aria-label="Close"
                  disabled={formLoading}
                ></button>
              </div>
              <div className="modal-body">
                {/* Error message inside modal */}
                {error && (
                  <div
                    className="alert alert-danger alert-dismissible fade show"
                    role="alert"
                  >
                    {error}
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setError(null)}
                      disabled={formLoading}
                    ></button>
                  </div>
                )}

                <form onSubmit={handleFormSubmit} className="organization-form">
                  <div className="row">
                    <div className="col-md-12 mb-3">
                      <label htmlFor="title" className="form-label">
                        Title *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="Enter dataset title"
                        required
                        autoComplete="off"
                        disabled={formLoading}
                      />
                    </div>

                    <div className="col-md-12 mb-3">
                      <label htmlFor="abstract" className="form-label">
                        Abstract *
                      </label>
                      <textarea
                        className="form-control"
                        id="abstract"
                        name="abstract"
                        rows="3"
                        value={formData.abstract}
                        onChange={handleInputChange}
                        placeholder="Provide a brief summary of the dataset"
                        required
                        autoComplete="off"
                        disabled={formLoading}
                      ></textarea>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label
                        htmlFor="quality_and_extend"
                        className="form-label"
                      >
                        Quality and Extend *
                      </label>
                      <textarea
                        className="form-control"
                        id="quality_and_extend"
                        name="quality_and_extend"
                        rows="3"
                        value={formData.quality_and_extend}
                        onChange={handleInputChange}
                        placeholder="Describe the quality and extend of the dataset"
                        required
                        autoComplete="off"
                        disabled={formLoading}
                      ></textarea>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label htmlFor="completeness" className="form-label">
                        Completeness *
                      </label>
                      <textarea
                        className="form-control"
                        id="completeness"
                        name="completeness"
                        rows="3"
                        value={formData.completeness}
                        onChange={handleInputChange}
                        placeholder="Describe the completeness of the dataset"
                        required
                        autoComplete="off"
                        disabled={formLoading}
                      ></textarea>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label htmlFor="dataset_history" className="form-label">
                        History of the Dataset
                      </label>
                      <textarea
                        className="form-control"
                        id="dataset_history"
                        name="dataset_history"
                        rows="3"
                        value={formData.dataset_history}
                        onChange={handleInputChange}
                        placeholder="Provide the history of the dataset"
                        autoComplete="off"
                        disabled={formLoading}
                      ></textarea>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label
                        htmlFor="production_purpose"
                        className="form-label"
                      >
                        Purpose of Production
                      </label>
                      <textarea
                        className="form-control"
                        id="production_purpose"
                        name="production_purpose"
                        rows="3"
                        value={formData.production_purpose}
                        onChange={handleInputChange}
                        placeholder="Explain the purpose of production"
                        autoComplete="off"
                        disabled={formLoading}
                      ></textarea>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label
                        htmlFor="process_description"
                        className="form-label"
                      >
                        Process Description
                      </label>
                      <textarea
                        className="form-control"
                        id="process_description"
                        name="process_description"
                        rows="3"
                        value={formData.process_description}
                        onChange={handleInputChange}
                        placeholder="Describe the process used to create the dataset"
                        autoComplete="off"
                        disabled={formLoading}
                      ></textarea>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="dataset_type" className="form-label">
                        Type of Dataset
                      </label>
                      <select
                        className="form-select"
                        id="dataset_type"
                        name="dataset_type"
                        value={formData.dataset_type}
                        onChange={handleInputChange}
                        disabled={formLoading}
                      >
                        <option value="">Select the type of dataset</option>
                        <option value="vector">Vector Data</option>
                        <option value="raster">Raster Data</option>
                        <option value="tabular">Tabular Data</option>
                        <option value="document">Document</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="dataset_language" className="form-label">
                        Dataset Language
                      </label>
                      <select
                        className="form-select"
                        id="dataset_language"
                        name="dataset_language"
                        value={formData.dataset_language}
                        onChange={handleInputChange}
                        disabled={formLoading}
                      >
                        <option value="">Select the dataset language</option>
                        <option value="en">English</option>
                        <option value="bn">Bengali</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label
                        htmlFor="additional_information"
                        className="form-label"
                      >
                        Additional Information
                      </label>
                      <textarea
                        className="form-control"
                        id="additional_information"
                        name="additional_information"
                        rows="3"
                        value={formData.additional_information}
                        onChange={handleInputChange}
                        placeholder="Provide any additional information"
                        autoComplete="off"
                        disabled={formLoading}
                      ></textarea>
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCloseModal}
                      disabled={formLoading}
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      className={`btn ${formLoading ? "btn-secondary" : "btn-teal"
                        }`}
                      disabled={formLoading}
                    >
                      {formLoading ? (
                        <>
                          <div
                            className="spinner-border spinner-border-sm me-2"
                            role="status"
                          >
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          Submitting...
                        </>
                      ) : (
                        "Submit"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .btn-teal {
          background-color: #20c997;
          border-color: #20c997;
          color: white;
          transition: all 0.2s ease;
        }

        .btn-teal:hover:not(:disabled) {
          background-color: #199d76;
          border-color: #199d76;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .btn-teal:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .dashboard-card {
          border-radius: 12px;
          border: none;
        }

        .card-title {
          color: #333;
          font-weight: 600;
          margin-bottom: 1.5rem;
        }

        .bg-teal {
          background-color: #20c997 !important;
        }

        .text-teal {
          color: #20c997 !important;
        }

        /* File Upload Styles */
        .file-upload-area {
          padding: 20px;
        }

        .file-drop-zone {
          border: 2px dashed #dee2e6;
          border-radius: 8px;
          padding: 30px;
          text-align: center;
          transition: all 0.3s ease;
          position: relative;
        }

        .file-drop-zone:hover {
          border-color: #20c997;
          background-color: #f8f9fa;
        }

        .file-input {
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          opacity: 0;
          cursor: pointer;
        }

        .file-drop-content {
          pointer-events: none;
        }

        .file-drop-placeholder {
          color: #6c757d;
          font-size: 16px;
        }

        .selected-file {
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #e8f5e8;
          padding: 10px;
          border-radius: 6px;
          border: 1px solid #d4edda;
        }

        .file-name {
          font-weight: 500;
          color: #155724;
        }

        .upload-progress {
          margin-top: 15px;
        }

        .progress-bar {
          transition: width 0.3s ease;
        }

        /* Form Styles */
        .form-label {
          font-weight: 500;
          color: #495057;
        }

        .form-control,
        .form-select {
          border-radius: 8px;
          padding: 10px 12px;
          border: 1px solid #ced4da;
          transition: all 0.2s ease;
        }

        .form-control:focus,
        .form-select:focus {
          border-color: #20c997;
          box-shadow: 0 0 0 0.2rem rgba(32, 201, 151, 0.25);
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .card-body {
            padding: 1rem;
          }

          .modal-dialog {
            margin: 0.5rem;
          }

          .modal-content {
            border-radius: 12px;
          }

          .file-drop-zone {
            padding: 20px;
          }
        }

        @media (max-width: 576px) {
          .modal-dialog {
            margin: 0.25rem;
          }

          .modal-body {
            padding: 1rem;
          }

          .modal-footer {
            flex-direction: column;
            gap: 10px;
          }

          .modal-footer .btn {
            width: 100%;
          }

          .file-drop-zone {
            padding: 15px;
          }

          .file-drop-placeholder {
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
}
