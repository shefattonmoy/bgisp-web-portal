import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useAuthRedirect from "../../hooks/authRedirect";

export default function EntryOrganizationPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const fileInputRef = useRef(null); 

  // Form state
  const [formData, setFormData] = useState({
    org_name: "",
    org_name_bn: "",
    org_info: "",
    org_info_bn: "",
    org_short: "",
    org_short_bn: "",
    website_url: "",
    image: null,
  });

  // Redirect if user is not authenticated
  useAuthRedirect();

  useEffect(() => {
    document.title = "Entry Organization";
  }, []);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/test/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => setMessage(data.message))
      .catch((error) => setError(error.message));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      image: e.target.files[0],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/entry_organization/`,
        {
          method: "POST",
          body: formDataToSend,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to submit organization data");
      }

      const result = await response.json();
      console.log("Success:", result);
      alert("Organization created successfully!");
      
      // Reset form including the image field
      setFormData({
        org_name: "",
        org_name_bn: "",
        org_info: "",
        org_info_bn: "",
        org_short: "",
        org_short_bn: "",
        website_url: "",
        image: null,
      });
      
      // Reset the file input field
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      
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
          Entry Organization
        </h1>
      </div>

      <div
        className="form-group"
        // style={{ overflowY: "auto", overflowX: "hidden", maxHeight: "75vh" }}
      >
        <div className="row">
          <div className="col-12 mb-4">
            <div className="card shadow-sm dashboard-card">
              <div className="card-body">
                <h5 className="card-title">Organization Information</h5>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="organization-form">
                  <div className="row">
                    {/* Organization Name (English) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="org_name" className="form-label">
                        Organization Name (English) *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="org_name"
                        name="org_name"
                        value={formData.org_name}
                        onChange={handleInputChange}
                        placeholder="Enter organization name"
                        autoComplete="off"
                        required
                      />
                    </div>

                    {/* Organization Name (Bengali) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="org_name_bn" className="form-label">
                        Organization Name (Bengali)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="org_name_bn"
                        name="org_name_bn"
                        value={formData.org_name_bn}
                        onChange={handleInputChange}
                        placeholder="Enter organization name (Bengali)"
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  <div className="row">
                    {/* Organization Short Name (English) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="org_short" className="form-label">
                        Short Name (English)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="org_short"
                        name="org_short"
                        value={formData.org_short}
                        onChange={handleInputChange}
                        placeholder="Enter organization short name"
                        autoComplete="off"
                      />
                    </div>

                    {/* Organization Short Name (Bengali) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="org_short_bn" className="form-label">
                        Short Name (Bengali)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="org_short_bn"
                        name="org_short_bn"
                        value={formData.org_short_bn}
                        onChange={handleInputChange}
                        placeholder="Enter organization short name (Bengali)"
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  <div className="row">
                    {/* Organization Information (English) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="org_info" className="form-label">
                        Organization Information (English)
                      </label>
                      <textarea
                        className="form-control"
                        id="org_info"
                        name="org_info"
                        rows="3"
                        value={formData.org_info}
                        onChange={handleInputChange}
                        placeholder="Enter organization information"
                        autoComplete="off"
                      ></textarea>
                    </div>

                    {/* Organization Information (Bengali) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="org_info_bn" className="form-label">
                        Organization Information (Bengali)
                      </label>
                      <textarea
                        className="form-control"
                        id="org_info_bn"
                        name="org_info_bn"
                        rows="3"
                        value={formData.org_info_bn}
                        onChange={handleInputChange}
                        placeholder="Enter organization information (Bengali)"
                        autoComplete="off"
                      ></textarea>
                    </div>
                  </div>

                  {/* Organization Website URL */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="website_url" className="form-label">
                        Organization Website URL
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="website_url"
                        name="website_url"
                        value={formData.website_url}
                        onChange={handleInputChange}
                        placeholder="Enter organization website URL"
                        autoComplete="off"
                      />
                    </div>

                  {/* Image Upload */}
                  <div className="row">
                    <div className="col-12 mb-3">
                      <label htmlFor="image" className="form-label">
                        Organization Image
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        id="image"
                        name="image"
                        accept="image/*"
                        onChange={handleFileChange}
                        ref={fileInputRef} // Add ref here
                      />
                      <div className="form-text">
                        Upload an image for the organization (optional)
                      </div>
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
                        {isSubmitting ? "Submitting..." : "Submit"}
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
        .form-control:focus,
        .input-group .form-control:focus,
        .input-group-text:focus,
        .select2-selection:focus {
          border-color: #ced4da;
          box-shadow: none;
          outline: none;
        }
        .organization-form {
          padding: 20px;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .form-label {
          font-weight: 500;
          color: #495057;
          margin-bottom: 8px;
        }

        .form-control {
          border-radius: 6px;
          border: 1px solid #ced4da;
          padding: 10px 12px;
          transition: all 0.2s ease;
        }

        .form-control:focus {
          border-color: #80bdff;
          box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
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

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .organization-form {
            padding: 15px;
          }

          .card-body {
            padding: 15px;
          }

          .form-control {
            padding: 8px 10px;
          }
        }

        @media (max-width: 576px) {
          .organization-form {
            padding: 10px;
          }

          .card-body {
            padding: 10px;
          }
        }
      `}</style>
    </div>
  );
}