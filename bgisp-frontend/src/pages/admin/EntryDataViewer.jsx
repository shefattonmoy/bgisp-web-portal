// src/pages/admin/EntryDataViewer.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuthRedirect from "../../hooks/authRedirect";

export default function EntryDataViewer() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [loadingOrgs, setLoadingOrgs] = useState(false);
  const navigate = useNavigate();

  // Form state for DataStorage model
  const [formData, setFormData] = useState({
    title: "",
    short_description: "",
    contributor: "",
    organization_id: "",
    data_type: "",
    file_quantity: "",
    files: [],
  });

  // Redirect if user is not authenticated
  useAuthRedirect();

  useEffect(() => {
    document.title = "Entry Data Viewer";
    fetchOrganizations();
  }, []);

  // Fetch organizations for dropdown
  const fetchOrganizations = async () => {
    setLoadingOrgs(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/get_all_organization/`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch organizations");
      }
      const data = await response.json();
      setOrganizations(data);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      setError("Failed to load organizations");
    } finally {
      setLoadingOrgs(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOrganizationChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      organization_id: value,
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData((prev) => ({
      ...prev,
      files: files,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSubmittedData(null);

    // Validate required fields
    if (!formData.title) {
      setError("Title is required");
      setIsSubmitting(false);
      return;
    }

    try {
      const formDataToSend = new FormData();

      // Append all form fields
      if (formData.title) formDataToSend.append("title", formData.title);
      if (formData.short_description) formDataToSend.append("short_description", formData.short_description);
      if (formData.contributor) formDataToSend.append("contributor", formData.contributor);
      if (formData.organization_id) formDataToSend.append("organization_id", formData.organization_id);
      if (formData.data_type) formDataToSend.append("data_type", formData.data_type);
      if (formData.file_quantity) formDataToSend.append("file_quantity", formData.file_quantity);

      // Append files - send all files (backend will need to handle multiple files)
      if (formData.files && formData.files.length > 0) {
        formData.files.forEach((file, index) => {
          formDataToSend.append(`files`, file);
        });
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/entry_data/`,
        {
          method: "POST",
          body: formDataToSend,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || result.error || "Failed to submit data");
      }

      console.log("Success:", result);
      setSubmittedData(result);
      alert("Data submitted successfully!");

      // Reset form
      setFormData({
        title: "",
        short_description: "",
        contributor: "",
        organization_id: "",
        data_type: "",
        file_quantity: "",
        files: [],
      });

      // Reset file input
      const fileInput = document.getElementById("fileUpload");
      if (fileInput) fileInput.value = "";

    } catch (error) {
      console.error("Error:", error);
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 mt-2 border-bottom">
        <h1 className="h2" style={{ marginBottom: 0 }}>
          Entry Data Viewer
        </h1>
      </div>

      <div className="form-group">
        <div className="row">
          <div className="col-12 mb-4">
            <div className="card shadow-sm dashboard-card">
              <div className="card-body">
                <h5 className="card-title">
                  Data Entry Form
                </h5>

                {error && (
                  <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    <strong>Error!</strong> {error}
                    <button type="button" className="btn-close" onClick={() => setError(null)} aria-label="Close"></button>
                  </div>
                )}

                {submittedData && (
                  <div className="alert alert-success alert-dismissible fade show" role="alert">
                    <strong>Success!</strong> Data has been submitted successfully.
                    <button type="button" className="btn-close" onClick={() => setSubmittedData(null)} aria-label="Close"></button>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="data-entry-form">
                  <div className="row">
                    {/* Title */}
                    <div className="col-md-12 mb-3">
                      <label htmlFor="title" className="form-label">
                        Title <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="Enter title"
                        autoComplete="off"
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    {/* Short Description */}
                    <div className="col-md-12 mb-3">
                      <label htmlFor="short_description" className="form-label">
                        Short Description
                      </label>
                      <textarea
                        className="form-control"
                        id="short_description"
                        name="short_description"
                        rows="3"
                        value={formData.short_description}
                        onChange={handleInputChange}
                        placeholder="Enter a short description of the data"
                        autoComplete="off"
                      ></textarea>
                      <small className="text-muted">Maximum 200 characters</small>
                    </div>
                  </div>

                  <div className="row">
                    {/* Contributor */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="contributor" className="form-label">
                        Contributor
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="contributor"
                        name="contributor"
                        value={formData.contributor}
                        onChange={handleInputChange}
                        placeholder="Enter contributor name"
                        autoComplete="off"
                      />
                    </div>

                    {/* Organization */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="organization_id" className="form-label">
                        Organization
                      </label>
                      <select
                        className="form-select"
                        id="organization_id"
                        name="organization_id"
                        value={formData.organization_id}
                        onChange={handleOrganizationChange}
                        disabled={loadingOrgs}
                      >
                        <option value="">Select organization</option>
                        {organizations.map((org) => (
                          <option key={org.id} value={org.id}>
                            {org.org_name}
                          </option>
                        ))}
                      </select>
                      {loadingOrgs && (
                        <small className="text-muted">Loading organizations...</small>
                      )}
                    </div>
                  </div>

                  <div className="row">
                    {/* Data Type/Format */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="data_type" className="form-label">
                        Data Type/Format
                      </label>
                      <select
                        className="form-select"
                        id="data_type"
                        name="data_type"
                        value={formData.data_type}
                        onChange={handleInputChange}
                      >
                        <option value="">Select data type</option>
                        <option value="raster">Raster (GeoTIFF, TIFF, etc.)</option>
                        <option value="tabular">Tabular (CSV, Excel, etc.)</option>
                        <option value="document">Document (PDF, DOC, DOCX, etc.)</option>
                        <option value="shape">Shape (SHP, SHX, DBF, etc.)</option>
                        <option value="image">Image (JPEG, PNG)</option>
                      </select>
                    </div>

                    {/* File Quantity */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="file_quantity" className="form-label">
                        File Quantity
                      </label>
                      <select
                        className="form-select"
                        id="file_quantity"
                        name="file_quantity"
                        value={formData.file_quantity}
                        onChange={handleInputChange}
                      >
                        <option value="">Select file quantity</option>
                        <option value="single">Single</option>
                        <option value="multiple">Multiple</option>
                      </select>
                    </div>
                  </div>

                  <div className="row">
                    {/* File Uploader */}
                    <div className="col-md-12 mb-3">
                      <label htmlFor="fileUpload" className="form-label">
                        File Upload
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        id="fileUpload"
                        name="files"
                        onChange={handleFileChange}
                        multiple
                      />
                      
                      {/* Display selected files */}
                      {formData.files.length > 0 && (
                        <div className="mt-2">
                          <strong>Selected Files ({formData.files.length}):</strong>
                          <ul className="list-unstyled mt-1">
                            {formData.files.map((file, index) => (
                              <li key={index} className="badge bg-secondary me-1 mb-1 p-2">
                                {file.name} ({(file.size / 1024).toFixed(2)} KB)
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="row">
                    <div className="col-12">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Submitting...
                          </>
                        ) : (
                          "Submit"
                        )}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary ms-2"
                        onClick={() => {
                          setFormData({
                            title: "",
                            short_description: "",
                            contributor: "",
                            organization_id: "",
                            data_type: "",
                            file_quantity: "",
                            files: [],
                          });
                          const fileInput = document.getElementById("fileUpload");
                          if (fileInput) fileInput.value = "";
                          setError(null);
                        }}
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </form>

                <div className="mt-4 d-none">
                  {error ? (
                    <p>Error: {error}</p>
                  ) : (
                    <p>{message || "Loading..."}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .data-entry-form {
          padding: 20px;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .form-label {
          font-weight: 500;
          color: #495057;
          margin-bottom: 8px;
        }

        .form-control, .form-select {
          border-radius: 6px;
          border: 1px solid #ced4da;
          padding: 10px 12px;
          transition: all 0.2s ease;
        }

        .form-control:focus, .form-select:focus {
          border-color: #80bdff;
          box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
          outline: none;
        }

        textarea.form-control {
          resize: vertical;
          min-height: 80px;
        }

        input[type="file"].form-control {
          padding: 8px;
        }

        .btn-primary {
          background-color: #0d6efd;
          border-color: #0d6efd;
          padding: 10px 20px;
          border-radius: 6px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: #0b5ed7;
          border-color: #0a58ca;
          transform: translateY(-1px);
        }

        .btn-primary:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .btn-secondary {
          padding: 10px 20px;
          border-radius: 6px;
          font-weight: 500;
        }

        .badge {
          font-size: 0.85rem;
          font-weight: normal;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .data-entry-form {
            padding: 15px;
          }

          .card-body {
            padding: 15px;
          }

          .form-control, .form-select {
            padding: 8px 10px;
          }
        }

        @media (max-width: 576px) {
          .data-entry-form {
            padding: 10px;
          }

          .card-body {
            padding: 10px;
          }

          .btn-primary, .btn-secondary {
            padding: 8px 16px;
          }
        }
      `}</style>
    </div>
  );
}