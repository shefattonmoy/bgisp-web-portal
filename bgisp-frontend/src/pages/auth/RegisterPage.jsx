import { useState, useEffect } from "react";
import Select from "react-select";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faLock,
  faEnvelope,
  faEye,
  faEyeSlash,
  faBuilding,
  faUsers,
  faIdBadge,
  faPhone,
  faUserCircle,
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { Link, useNavigate } from "react-router-dom";

export default function RegisterPage() {
  useEffect(() => {
    document.title = "Register";
  }, []);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  const [members, setMembers] = useState([]);
  const [loadingOrgs, setLoadingOrgs] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    user_type: { value: "MOD", label: "Moderator" },
    phone: "",
    password: "",
    confirm_password: "",
    organization: null,
    member: null,
    rememberMe: true,
  });

  const userTypeOptions = [{ value: "MOD", label: "Moderator" }];

  useEffect(() => {
    fetchOrganizations();
  }, []);

  useEffect(() => {
    if (formData.organization) {
      fetchMembers(formData.organization.value);
      setFormData((prev) => ({ ...prev, member: null }));
    } else {
      setMembers([]);
      setFormData((prev) => ({ ...prev, member: null }));
    }
  }, [formData.organization]);

  const fetchOrganizations = async () => {
    setLoadingOrgs(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/get_member_organizations/`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const orgOptions = data.map((org) => ({
          value: org.id,
          label: org.org_name,
        }));
        setOrganizations(orgOptions);
      }
    } catch (err) {
      console.error("Error fetching organizations:", err);
      setError("Failed to load organizations. Please try again.");
    } finally {
      setLoadingOrgs(false);
    }
  };

  const fetchMembers = async (organizationId) => {
    setLoadingMembers(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/get_focal_persons/`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const orgName = organizations.find(
          (org) => org.value === organizationId
        )?.label;
        const filteredMembers = data.filter(
          (member) =>
            member.organization &&
            member.organization.toLowerCase() === orgName?.toLowerCase()
        );

        const memberOptions = filteredMembers.map((member) => ({
          value: member.id,
          label: `${member.name} (${member.designation})`,
        }));

        setMembers(memberOptions);
      }
    } catch (err) {
      console.error("Error fetching members:", err);
      setError("Failed to load members. Please try again.");
      setMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);
  const toggleConfirmPasswordVisibility = () =>
    setShowConfirmPassword((prev) => !prev);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSelectChange = (name, selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      [name]: selectedOption,
    }));

    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.username.trim()) {
      errors.username = "Username is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!formData.phone.trim()) {
      errors.phone = "Phone number is required";
    }

    if (!formData.password) {
      errors.password = "Password is required";
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirm_password) {
      errors.confirm_password = "Please confirm your password";
    } else if (formData.password !== formData.confirm_password) {
      errors.confirm_password = "Passwords do not match";
    }

    if (!formData.organization) {
      errors.organization = "Organization is required";
    }

    if (!formData.member) {
      errors.member = "Focal person is required";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const body = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        user_role: formData.user_type.value,
        mobile_no: formData.phone,
        focal_person_id: formData.member.value,
        organization_id: formData.organization.value,
      };

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/register/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Registration failed");
      }

      alert("Registration successful. Please log in.");
      navigate("/login");
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loginBoxStyle = {
    width: "100%",
    maxWidth: "800px",
    minWidth: "800px",
    padding: "2rem",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.15)",
    backgroundColor: "#fff",
    animation: "fadeIn 0.5s ease-out",
    margin: "1.5rem auto",
  };

  const iconStyle = {
    marginRight: "8px",
    color: "#667eea",
    width: "16px",
  };

  const togglePasswordStyle = {
    cursor: "pointer",
    color: "#6c757d",
    display: "flex",
    alignItems: "center",
    padding: "0 1rem",
    backgroundColor: "#fff",
    border: "2px solid #e2e8f0",
    borderLeft: "none",
    borderRadius: "0 8px 8px 0",
    transition: "all 0.3s ease",
  };

  const inputStyle = (hasError) => ({
    width: "100%",
    padding: "0.75rem 1rem",
    border: `2px solid ${hasError ? "#e53e3e" : "#e2e8f0"}`,
    borderRadius: "8px",
    fontSize: "1rem",
    transition: "all 0.3s ease",
    backgroundColor: "#fff",
    boxSizing: "border-box",
  });

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "48px",
      borderRadius: "8px",
      border: `2px solid ${state.selectProps.hasError ? "#e53e3e" : "#e2e8f0"}`,
      backgroundColor: state.isDisabled ? "#f7fafc" : "white",
      "&:hover": {
        borderColor: state.selectProps.hasError ? "#e53e3e" : "#e2e8f0",
      },
      boxShadow: state.isFocused
        ? `0 0 0 3px ${
            state.selectProps.hasError
              ? "rgba(229, 62, 62, 0.1)"
              : "rgba(102, 126, 234, 0.1)"
          }`
        : "none",
      borderColor: state.isFocused
        ? state.selectProps.hasError
          ? "#e53e3e"
          : "#667eea"
        : state.selectProps.hasError
        ? "#e53e3e"
        : "#e2e8f0",
    }),
    valueContainer: (base) => ({
      ...base,
      padding: "0 1rem",
    }),
    singleValue: (base) => ({
      ...base,
      maxWidth: "calc(100% - 20px)",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    }),
    placeholder: (base) => ({
      ...base,
      maxWidth: "calc(100% - 20px)",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#667eea"
        : state.isFocused
        ? "#f7fafc"
        : "white",
      color: state.isSelected ? "white" : "#2d3748",
      maxWidth: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    }),
    menu: (base) => ({
      ...base,
      borderRadius: "8px",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
      width: "100%",
    }),
  };

  return (
    <>
      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(-20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }

          .form-control:focus,
          .input-group .form-control:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          }

          .form-row {
            display: flex;
            flex-wrap: wrap;
            margin: 0 -0.5rem;
            margin-bottom: 1rem;
          }

          .form-col {
            flex: 1;
            min-width: 250px;
            padding: 0 0.5rem;
            margin-bottom: 0.75rem;
          }

          .validation-error {
            color: #e53e3e;
            font-size: 0.875rem;
            margin-top: 0.25rem;
            display: flex;
            align-items: center;
          }

          .error-alert {
            padding: 0.75rem 1rem;
            border-radius: 8px;
            margin-bottom: 1rem;
            font-size: 0.9rem;
            display: flex;
            align-items: center;
            animation: fadeIn 0.3s ease-out;
            background-color: #fed7d7;
            color: #c53030;
            border: 1px solid #feb2b2;
          }

          .spinner {
            width: 1rem;
            height: 1rem;
            border: 2px solid transparent;
            border-top: 2px solid currentColor;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-right: 0.5rem;
          }

          @media (max-width: 850px) {
            .login-box {
              width: 95% !important;
              min-width: unset !important;
              max-width: 95% !important;
            }
          }

          @media (max-width: 768px) {
            .form-col {
              flex: 0 0 100%;
              min-width: 100%;
            }
          }

          @media (max-width: 480px) {
            .login-box {
              padding: 1.5rem !important;
              width: 100% !important;
              min-width: unset !important;
              max-width: 100% !important;
              margin: 1rem auto !important;
            }
          }

          .card-header-custom {
            text-align: center;
            margin-bottom: 1.5rem;
          }

          .header-icon {
            font-size: 2.5rem;
            background: linear-gradient(135deg, #667eea, #764ba2);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin-bottom: 0.75rem;
          }

          .card-title {
            font-size: 1.75rem;
            font-weight: 700;
            color: #2d3748;
            margin-bottom: 0.5rem;
            line-height: 1.2;
          }

          .input-group-custom {
            display: flex;
            align-items: stretch;
            width: 100%;
          }

          .input-group-custom .form-control {
            border-right: none;
            border-radius: 8px 0 0 8px;
          }

          .no-options-text {
            color: #718096;
            font-size: 0.8rem;
            margin-top: 0.25rem;
            display: block;
          }

          body {
            overflow: hidden;
          }
        `}
      </style>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          padding: "1rem",
          overflow: "hidden",
        }}
      >
        <div className="login-box" style={loginBoxStyle}>
          <div className="card-header-custom">
            <div>
              <FontAwesomeIcon icon={faUserCircle} className="header-icon" />
            </div>
            <h4 className="card-title">Create Account</h4>
          </div>

          <div className="card-body">
            {error && (
              <div className="error-alert" role="alert">
                <FontAwesomeIcon
                  icon={faCircleExclamation}
                  style={{ marginRight: "8px" }}
                />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off">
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
                    style={inputStyle(!!validationErrors.username)}
                    placeholder="Enter username"
                    value={formData.username}
                    onChange={handleInputChange}
                    disabled={loading}
                    required
                    autoComplete="off"
                  />
                  {validationErrors.username && (
                    <div className="validation-error">
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        style={{ marginRight: "4px", fontSize: "0.75rem" }}
                      />
                      {validationErrors.username}
                    </div>
                  )}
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
                    style={inputStyle(!!validationErrors.email)}
                    placeholder="Enter email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={loading}
                    required
                    autoComplete="off"
                  />
                  {validationErrors.email && (
                    <div className="validation-error">
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        style={{ marginRight: "4px", fontSize: "0.75rem" }}
                      />
                      {validationErrors.email}
                    </div>
                  )}
                </div>
              </div>

              {/* User Type and Phone Number Row */}
              <div className="form-row">
                <div className="form-col">
                  <label className="form-label">
                    <FontAwesomeIcon icon={faIdBadge} style={iconStyle} />
                    User Type
                  </label>
                  <Select
                    options={userTypeOptions}
                    value={formData.user_type}
                    isDisabled
                    styles={selectStyles}
                    classNamePrefix="react-select"
                  />
                </div>

                <div className="form-col">
                  <label htmlFor="phone" className="form-label">
                    <FontAwesomeIcon icon={faPhone} style={iconStyle} />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    style={inputStyle(!!validationErrors.phone)}
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={loading}
                    required
                    autoComplete="off"
                  />
                  {validationErrors.phone && (
                    <div className="validation-error">
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        style={{ marginRight: "4px", fontSize: "0.75rem" }}
                      />
                      {validationErrors.phone}
                    </div>
                  )}
                </div>
              </div>

              {/* Organization and Focal Person Row */}
              <div className="form-row">
                <div className="form-col">
                  <label className="form-label">
                    <FontAwesomeIcon icon={faBuilding} style={iconStyle} />
                    Organization
                  </label>
                  <Select
                    options={organizations}
                    value={formData.organization}
                    onChange={(selected) =>
                      handleSelectChange("organization", selected)
                    }
                    isSearchable
                    placeholder="Select organization"
                    isLoading={loadingOrgs}
                    styles={selectStyles}
                    classNamePrefix="react-select"
                    hasError={!!validationErrors.organization}
                    required
                  />
                  {validationErrors.organization && (
                    <div className="validation-error">
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        style={{ marginRight: "4px", fontSize: "0.75rem" }}
                      />
                      {validationErrors.organization}
                    </div>
                  )}
                </div>

                <div className="form-col">
                  <label className="form-label">
                    <FontAwesomeIcon icon={faUsers} style={iconStyle} />
                    Focal Person
                  </label>
                  <Select
                    options={members}
                    value={formData.member}
                    onChange={(selected) =>
                      handleSelectChange("member", selected)
                    }
                    isSearchable
                    placeholder={
                      formData.organization
                        ? members.length > 0
                          ? "Select focal person"
                          : "No Available Options"
                        : "Please select organization first"
                    }
                    isDisabled={
                      !formData.organization ||
                      loadingMembers ||
                      members.length === 0
                    }
                    isLoading={loadingMembers}
                    styles={selectStyles}
                    classNamePrefix="react-select"
                    hasError={!!validationErrors.member}
                    required
                    noOptionsMessage={() => "No Available Options"}
                  />
                  {loadingMembers && (
                    <small className="text-muted">
                      Loading focal persons...
                    </small>
                  )}
                  {validationErrors.member && (
                    <div className="validation-error">
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        style={{ marginRight: "4px", fontSize: "0.75rem" }}
                      />
                      {validationErrors.member}
                    </div>
                  )}
                </div>
              </div>

              {/* Password and Confirm Password Row */}
              <div className="form-row">
                <div className="form-col">
                  <label htmlFor="password" className="form-label">
                    <FontAwesomeIcon icon={faLock} style={iconStyle} />
                    Password
                  </label>
                  <div className="input-group-custom">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      style={{
                        ...inputStyle(!!validationErrors.password),
                        borderRight: "none",
                        borderRadius: "8px 0 0 8px",
                      }}
                      placeholder="Enter password"
                      value={formData.password}
                      onChange={handleInputChange}
                      disabled={loading}
                      required
                      autoComplete="new-password"
                    />
                    <span
                      style={togglePasswordStyle}
                      onClick={togglePasswordVisibility}
                    >
                      <FontAwesomeIcon
                        icon={showPassword ? faEye : faEyeSlash}
                      />
                    </span>
                  </div>
                  {validationErrors.password && (
                    <div className="validation-error">
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        style={{ marginRight: "4px", fontSize: "0.75rem" }}
                      />
                      {validationErrors.password}
                    </div>
                  )}
                </div>

                <div className="form-col">
                  <label htmlFor="confirm_password" className="form-label">
                    <FontAwesomeIcon icon={faLock} style={iconStyle} />
                    Confirm Password
                  </label>
                  <div className="input-group-custom">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirm_password"
                      name="confirm_password"
                      style={{
                        ...inputStyle(!!validationErrors.confirm_password),
                        borderRight: "none",
                        borderRadius: "8px 0 0 8px",
                      }}
                      placeholder="Confirm password"
                      value={formData.confirm_password}
                      onChange={handleInputChange}
                      disabled={loading}
                      required
                      autoComplete="new-password"
                    />
                    <span
                      style={togglePasswordStyle}
                      onClick={toggleConfirmPasswordVisibility}
                    >
                      <FontAwesomeIcon
                        icon={showConfirmPassword ? faEye : faEyeSlash}
                      />
                    </span>
                  </div>
                  {validationErrors.confirm_password && (
                    <div className="validation-error">
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        style={{ marginRight: "4px", fontSize: "0.75rem" }}
                      />
                      {validationErrors.confirm_password}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="mx-auto d-block btn w-50 mt-3"
                disabled={loading}
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  border: "none",
                  padding: "0.875rem 1.5rem",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  color: "white",
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.7 : 1,
                  transition: "all 0.3s ease",
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.target.style.transform = "translateY(-1px)";
                    e.target.style.boxShadow =
                      "0 4px 12px rgba(102, 126, 234, 0.4)";
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading) {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow = "none";
                  }
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner" />
                    Registering...
                  </>
                ) : (
                  "Register"
                )}
              </button>

              <div className="mt-3 text-center">
                <small>
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="text-decoration-none"
                    style={{ color: "#667eea", fontWeight: "500" }}
                  >
                    Login here
                  </Link>
                </small>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
