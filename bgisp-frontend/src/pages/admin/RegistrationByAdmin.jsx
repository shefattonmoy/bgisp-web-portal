import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faEnvelope,
  faPhone,
  faBuilding,
  faLock,
  faEye,
  faEyeSlash,
  faUserTag,
  faUserShield,
} from "@fortawesome/free-solid-svg-icons";
import Select from "react-select";

const RegistrationByAdminForm = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    organization: null,
    user_category: null,
    user_role: null,
    password: "",
    confirm_password: "",
  });

  useEffect(() => {
    document.title = "Registration";
    fetchOrganizations();
  }, []);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingOrgs, setLoadingOrgs] = useState(true);
  const [organizations, setOrganizations] = useState([]);

  // User category options
  const userCategoryOptions = [
    { value: "BBS", label: "BBS" },
    { value: "External", label: "External" },
  ];

  // User role options
  const userRoleOptions = [
    { value: "Moderator", label: "Moderator" },
    { value: "Focal Person", label: "Focal Person" },
  ];

  const fetchOrganizations = async () => {
    try {
      setLoadingOrgs(true);
      const language = localStorage.getItem("language") || "en";

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/get_member_organizations/?lang=${language}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const orgOptions = data.map((org) => ({
        value: org.id,
        label: org.org_name,
        image_path: org.image_path,
      }));

      setOrganizations(orgOptions);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      setError("Failed to load organizations. Please try again later.");
    } finally {
      setLoadingOrgs(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSelectChange = (name, selected) => {
    setFormData({
      ...formData,
      [name]: selected,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match");
      return;
    }

    if (!formData.organization) {
      setError("Please select an organization");
      return;
    }

    if (!formData.user_category) {
      setError("Please select a user category");
      return;
    }

    if (!formData.user_role) {
      setError("Please select a user role");
      return;
    }

    setError("");
    setLoading(true);

    const submissionData = {
      username: formData.username,
      email: formData.email,
      phone: formData.phone,
      organization_id: formData.organization.value,
      user_category: formData.user_category.value,
      user_role: formData.user_role.value,
      password: formData.password,
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/registration_by_admin/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Registration successful!");
        // Reset form
        setFormData({
          username: "",
          email: "",
          phone: "",
          organization: null,
          user_category: null,
          user_role: null,
          password: "",
          confirm_password: "",
        });
      } else {
        setError(data.error || "Registration failed");
      }
    } catch (error) {
      setError("Network error. Please try again.");
      console.error("Registration error:", error);
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const iconStyle = {
    marginRight: "8px",
    width: "16px",
    color: "#0d6efd",
  };

  const togglePasswordStyle = {
    cursor: "pointer",
    borderLeft: "none",
  };

  const selectStyles = {
    control: (provided) => ({
      ...provided,
      borderColor: "#ced4da",
      boxShadow: "none",
      "&:hover": {
        borderColor: "#ced4da",
      },
    }),
    option: (provided, state) => ({
      ...provided,
      display: "flex",
      alignItems: "center",
    }),
  };

  const formatOptionLabel = ({ label, image_path }) => (
    <div style={{ display: "flex", alignItems: "center" }}>
      {image_path && (
        <img
          src={image_path}
          alt={label}
          style={{
            width: "20px",
            height: "20px",
            marginRight: "10px",
            objectFit: "contain",
          }}
          onError={(e) => {
            // Hide image if it fails to load
            e.target.style.display = "none";
          }}
        />
      )}
      <span>{label}</span>
    </div>
  );

  const validOrganizations = organizations.filter(
    (org) =>
      org.label && typeof org.label === "string" && org.label.trim() !== ""
  );

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 mt-2 border-bottom">
        <h1 className="h2" style={{ marginBottom: 0 }}>
          Registration Panel
        </h1>
      </div>

      <div
        className="form-group"
        style={{ overflowY: "auto", overflowX: "hidden", maxHeight: "75vh" }}
      >
        <div className="row">
          <div className="col-lg-12 col-md-8 col-sm-12 mb-4">
            <div
              className="card shadow-sm dashboard-card"
              style={{ minHeight: "300px" }}
            >
              <div className="card-body">
                <h5 className="card-title">Registration Form</h5>

                <style>
                  {`
                    .form-control:focus,
                    .input-group .form-control:focus,
                    .input-group-text:focus,
                    .react-select__control:focus-within {
                      border-color: #ced4da;
                      box-shadow: none;
                      outline: none;
                    }
                    .form-row {
                      display: flex;
                      flex-wrap: wrap;
                      margin: 0 -10px;
                    }
                    .form-col {
                      flex: 1;
                      min-width: 250px;
                      padding: 0 10px;
                      margin-bottom: 1rem;
                    }
                    @media (max-width: 768px) {
                      .form-col {
                        flex: 0 0 100%;
                        min-width: 100%;
                      }
                    }
                  `}
                </style>

                {error && (
                  <div className="alert alert-danger mb-3" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  {/* Username and Email Row */}
                  <div className="form-row">
                    <div className="form-col">
                      <label htmlFor="username" className="form-label">
                        <FontAwesomeIcon icon={faUser} style={iconStyle} />
                        Username
                      </label>
                      <input
                        type="text"
                        id="username"
                        name="username"
                        className="form-control"
                        placeholder="Enter username"
                        value={formData.username}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-col">
                      <label htmlFor="email" className="form-label">
                        <FontAwesomeIcon icon={faEnvelope} style={iconStyle} />
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        className="form-control"
                        placeholder="Enter email"
                        autoComplete="off"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Phone Number and Organization Row */}
                  <div className="form-row">
                    <div className="form-col">
                      <label htmlFor="phone" className="form-label">
                        <FontAwesomeIcon icon={faPhone} style={iconStyle} />
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        className="form-control"
                        placeholder="Enter phone number"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-col">
                      <label className="form-label">
                        <FontAwesomeIcon icon={faBuilding} style={iconStyle} />
                        Organization
                      </label>
                      <Select
                        options={validOrganizations}
                        value={formData.organization}
                        onChange={(selected) =>
                          handleSelectChange("organization", selected)
                        }
                        isSearchable
                        placeholder={
                          loadingOrgs
                            ? "Loading organizations..."
                            : "Select organization"
                        }
                        isLoading={loadingOrgs}
                        styles={selectStyles}
                        className="react-select-container"
                        classNamePrefix="react-select"
                        formatOptionLabel={formatOptionLabel}
                        required
                      />
                    </div>
                  </div>

                  {/* User Category and User Role Row */}
                  <div className="form-row">
                    <div className="form-col">
                      <label className="form-label">
                        <FontAwesomeIcon icon={faUserTag} style={iconStyle} />
                        User Category
                      </label>
                      <Select
                        options={userCategoryOptions}
                        value={formData.user_category}
                        onChange={(selected) =>
                          handleSelectChange("user_category", selected)
                        }
                        isSearchable
                        placeholder="Select user category"
                        styles={selectStyles}
                        className="react-select-container"
                        classNamePrefix="react-select"
                        required
                      />
                    </div>

                    <div className="form-col">
                      <label className="form-label">
                        <FontAwesomeIcon icon={faUserShield} style={iconStyle} />
                        User Role
                      </label>
                      <Select
                        options={userRoleOptions}
                        value={formData.user_role}
                        onChange={(selected) =>
                          handleSelectChange("user_role", selected)
                        }
                        isSearchable
                        placeholder="Select user role"
                        styles={selectStyles}
                        className="react-select-container"
                        classNamePrefix="react-select"
                        required
                      />
                    </div>
                  </div>

                  {/* Password and Confirm Password Row */}
                  <div className="form-row">
                    <div className="form-col">
                      <label htmlFor="password" className="form-label">
                        <FontAwesomeIcon icon={faLock} style={iconStyle} />
                        Password
                      </label>
                      <div className="input-group">
                        <input
                          type={showPassword ? "text" : "password"}
                          id="password"
                          name="password"
                          className="form-control"
                          placeholder="Enter password"
                          value={formData.password}
                          onChange={handleInputChange}
                          required
                        />
                        <span
                          className="input-group-text bg-white"
                          style={togglePasswordStyle}
                          onClick={togglePasswordVisibility}
                        >
                          <FontAwesomeIcon
                            icon={showPassword ? faEye : faEyeSlash}
                          />
                        </span>
                      </div>
                    </div>

                    <div className="form-col">
                      <label htmlFor="confirm_password" className="form-label">
                        <FontAwesomeIcon icon={faLock} style={iconStyle} />
                        Confirm Password
                      </label>
                      <div className="input-group">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          id="confirm_password"
                          name="confirm_password"
                          className="form-control"
                          placeholder="Confirm password"
                          value={formData.confirm_password}
                          onChange={handleInputChange}
                          required
                        />
                        <span
                          className="input-group-text bg-white"
                          style={togglePasswordStyle}
                          onClick={toggleConfirmPasswordVisibility}
                        >
                          <FontAwesomeIcon
                            icon={showConfirmPassword ? faEye : faEyeSlash}
                          />
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="me-auto d-block btn btn-success w-10 mt-2"
                    disabled={loading || loadingOrgs}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                        />
                        Registering...
                      </>
                    ) : (
                      "Register"
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationByAdminForm;