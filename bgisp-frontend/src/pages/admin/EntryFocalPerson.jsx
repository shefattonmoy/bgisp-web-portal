import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuthRedirect from "../../hooks/authRedirect";
import Select from "react-select";

export default function EntryFocalPersonPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  const [organizationOptions, setOrganizationOptions] = useState([]);
  const [loadingOrgs, setLoadingOrgs] = useState(true);
  const [formResetKey, setFormResetKey] = useState(0);
  const navigate = useNavigate();

  // Form state - UPDATED TO MATCH FOCAL PERSONS MODEL
  const [formData, setFormData] = useState({
    name: "",
    name_bn: "",
    designation: "",
    designation_bn: "",
    phone: "",
    email: "",
    organization: "",
    image: null,
  });

  // Redirect if user is not authenticated
  useAuthRedirect();

  useEffect(() => {
    document.title = "Entry Focal Point";

    // Fetch organizations for dropdown
    fetch(`${import.meta.env.VITE_API_BASE_URL}/get_all_organization/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch organizations");
        }
        return response.json();
      })
      .then((data) => {
        setOrganizations(data);

        // Format data for react-select
        const options = data.map((org) => ({
          value: org.id,
          label: org.org_name,
        }));
        setOrganizationOptions(options);
        setLoadingOrgs(false);
      })
      .catch((error) => {
        console.error("Error fetching organizations:", error);
        setLoadingOrgs(false);
        setError("Failed to load organizations. Please refresh the page.");
      });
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

  const handleOrganizationChange = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      organization: selectedOption ? selectedOption.value : "",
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

      // Append all form data with CORRECT FIELD NAMES
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null && formData[key] !== "") {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/entry_focal_person/`,
        {
          method: "POST",
          body: formDataToSend,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to submit focal person data."
        );
      }

      console.log("Success:", result);
      alert("Focal person created successfully!");

      // Reset form with CORRECT FIELD NAMES
      setFormData({
        name: "",
        name_bn: "",
        designation: "",
        designation_bn: "",
        phone: "",
        email: "",
        organization: "",
        image: null,
      });
      setFormResetKey((prev) => prev + 1);
    } catch (error) {
      console.error("Error:", error);
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get the currently selected organization for react-select
  const selectedOrganization = organizationOptions.find(
    (option) => option.value === formData.organization
  );

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 mt-2 border-bottom">
        <h1 className="h2" style={{ marginBottom: 0 }}>
          Entry Focal Point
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
                <h5 className="card-title">Focal Point Information</h5>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="organization-form">
                  <div className="row">
                    {/* Name (English) - UPDATED FIELD NAME */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="name" className="form-label">
                        Name (English) *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Name"
                        autoComplete="off"
                        required
                      />
                    </div>

                    {/* Name (Bengali) - UPDATED FIELD NAME */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="name_bn" className="form-label">
                        Name (Bengali)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="name_bn"
                        name="name_bn"
                        value={formData.name_bn}
                        onChange={handleInputChange}
                        placeholder="Enter your name (Bengali)"
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  <div className="row">
                    {/* Designation (English) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="designation" className="form-label">
                        Designation (English)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="designation"
                        name="designation"
                        value={formData.designation}
                        onChange={handleInputChange}
                        placeholder="Enter your designation"
                        autoComplete="off"
                      />
                    </div>

                    {/* Designation (Bengali) */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="designation_bn" className="form-label">
                        Designation (Bengali)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="designation_bn"
                        name="designation_bn"
                        value={formData.designation_bn}
                        onChange={handleInputChange}
                        placeholder="Enter your designation (Bengali)"
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  <div className="row">
                    {/* Phone - NEW FIELD */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="phone" className="form-label">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Enter phone number"
                        autoComplete="off"
                        required
                      />
                    </div>

                    {/* Email - NEW FIELD */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="email" className="form-label">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter email address"
                        autoComplete="off"
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    {/* Organization Dropdown with react-select */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="organization" className="form-label">
                        Organization
                      </label>
                      <Select
                        key={formResetKey}
                        id="organization"
                        name="organization"
                        options={organizationOptions}
                        value={selectedOrganization}
                        onChange={handleOrganizationChange}
                        isDisabled={loadingOrgs}
                        isClearable={true}
                        placeholder="Select Organization"
                        isLoading={loadingOrgs}
                        className="react-select-container"
                        classNamePrefix="react-select"
                      />
                      {loadingOrgs && (
                        <div className="form-text">
                          Loading organizations...
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div className="row">
                    <div className="col-12 mb-3">
                      <label htmlFor="image" className="form-label">
                        Focal Person Image
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        id="image"
                        name="image"
                        accept="image/*"
                        onChange={handleFileChange}
                        key={formResetKey}
                      />
                      <div className="form-text">
                        Upload an image for the focal person (optional)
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

        /* React Select custom styling to match Bootstrap */
        :global(.react-select-container) {
          margin-bottom: 0;
        }

        :global(.react-select__control) {
          border-radius: 6px;
          border: 1px solid #ced4da;
          min-height: 38px;
          transition: all 0.2s ease;
        }

        :global(.react-select__control:hover) {
          border-color: #ced4da;
        }

        :global(.react-select__control--is-focused) {
          border-color: #80bdff;
          box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
        }

        :global(.react-select__value-container) {
          padding: 2px 8px;
        }

        :global(.react-select__input) {
          margin: 0;
          padding: 0;
        }

        :global(.react-select__indicator) {
          padding: 6px;
        }

        :global(.react-select__menu) {
          border-radius: 6px;
          border: 1px solid #ced4da;
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
        }

        :global(.react-select__option) {
          padding: 8px 12px;
        }

        :global(.react-select__option--is-focused) {
          background-color: #f8f9fa;
          color: #495057;
        }

        :global(.react-select__option--is-selected) {
          background-color: #0d6efd;
          color: white;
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
