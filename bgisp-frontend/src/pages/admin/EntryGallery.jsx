import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuthRedirect from "../../hooks/authRedirect";

export default function EntryGalleryPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // Form state for Gallery model
  const [formData, setFormData] = useState({
    title: "",
    title_bn: "",
    short_details: "",
    short_details_bn: "",
    image: null,
  });

  // Redirect if user is not authenticated
  useAuthRedirect();

  useEffect(() => {
    document.title = "Entry Gallery";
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
    setError(null);

    try {
      const formDataToSend = new FormData();

      // Append all form data
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null && formData[key] !== "") {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/entry_gallery/`,
        {
          method: "POST",
          body: formDataToSend,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to submit gallery item data"
        );
      }

      console.log("Success:", result);
      alert("Gallery item created successfully!");

      // Reset form
      setFormData({
        title: "",
        title_bn: "",
        short_details: "",
        short_details_bn: "",
        image: null,
      });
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
          Entry Gallery Item
        </h1>
      </div>

      <div
        className="form-group"
        style={{ overflowY: "auto", overflowX: "hidden", maxHeight: "75vh" }}
      >
        <div className="row">
          <div className="col-12 mb-4">
            <div className="card shadow-sm dashboard-card">
              <div className="card-body">
                <h5 className="card-title">
                  Gallery Item Information
                </h5>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="organization-form">
                  <div className="row">
                    {/* Title (English) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="title" className="form-label">
                        Title (English) *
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

                    {/* Title (Bengali) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="title_bn" className="form-label">
                        Title (Bengali)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="title_bn"
                        name="title_bn"
                        value={formData.title_bn}
                        onChange={handleInputChange}
                        placeholder="Enter title (Bengali)"
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  <div className="row">
                    {/* Short Details (English) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="short_details" className="form-label">
                        Short Details (English)
                      </label>
                      <textarea
                        className="form-control"
                        id="short_details"
                        name="short_details"
                        rows="3"
                        value={formData.short_details}
                        onChange={handleInputChange}
                        placeholder="Enter short details"
                        autoComplete="off"
                      ></textarea>
                    </div>

                    {/* Short Details (Bengali) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="short_details_bn" className="form-label">
                        Short Details (Bengali)
                      </label>
                      <textarea
                        className="form-control"
                        id="short_details_bn"
                        name="short_details_bn"
                        rows="3"
                        value={formData.short_details_bn}
                        onChange={handleInputChange}
                        placeholder="Enter short details (Bengali)"
                        autoComplete="off"
                      ></textarea>
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div className="row">
                    <div className="col-12 mb-3">
                      <label htmlFor="image" className="form-label">
                        Gallery Image *
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        id="image"
                        name="image"
                        accept="image/jpeg,image/png,image/gif,image/jpg,image/webp,image/svg"
                        onChange={handleFileChange}
                        required
                      />
                      <div className="form-text">
                        Upload an image for the gallery (JPG, PNG, GIF, WEBP, SVG allowed, max 10MB)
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

        textarea.form-control {
          resize: vertical;
          min-height: 80px;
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