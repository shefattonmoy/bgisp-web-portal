import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLock,
  faKey,
  faCircleExclamation,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate, Link, useParams } from "react-router-dom";
import styled, { keyframes } from "styled-components";

// Styled Components (keep your existing styles)
const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;

  @media (max-width: 480px) {
    padding: 1rem;
  }
`;

const Card = styled.div`
  width: 100%;
  min-width: 420px;
  max-width: 480px;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  background: #fff;
  backdrop-filter: blur(10px);
  animation: ${fadeIn} 0.5s ease-out;

  @media (max-width: 480px) {
    padding: 2rem 1.5rem;
  }
`;

const CardHeader = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

const IconContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
`;

const HeaderIcon = styled(FontAwesomeIcon)`
  font-size: 2.5rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Title = styled.h2`
  font-size: 1.75rem;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 0.5rem;
  line-height: 1.2;
`;

const Subtitle = styled.p`
  color: #718096;
  font-size: 0.9rem;
  line-height: 1.4;
  margin: 0;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
`;

const InputIcon = styled(FontAwesomeIcon)`
  margin-right: 0.5rem;
  color: #667eea;
  width: 16px;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid ${(props) => (props.hasError ? "#e53e3e" : "#e2e8f0")};
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background-color: #fff;

  &:focus {
    outline: none;
    border-color: ${(props) => (props.hasError ? "#e53e3e" : "#667eea")};
    box-shadow: 0 0 0 3px
      ${(props) =>
        props.hasError ? "rgba(229, 62, 62, 0.1)" : "rgba(102, 126, 234, 0.1)"};
  }

  &:disabled {
    background-color: #f7fafc;
    cursor: not-allowed;
    opacity: 0.7;
  }

  &::placeholder {
    color: #a0aec0;
  }
`;

const InputGroup = styled.div`
  display: flex;
  align-items: stretch;
  width: 100%;
`;

const PasswordToggle = styled.span`
  display: flex;
  align-items: center;
  padding: 0 1rem;
  background-color: #fff;
  border: 2px solid #e2e8f0;
  border-left: none;
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #6c757d;
  
  &:hover {
    color: #000;
    background-color: #f8f9fa;
  }
`;

const ValidationError = styled.div`
  color: #e53e3e;
  font-size: 0.875rem;
  margin-top: 0.25rem;
  display: flex;
  align-items: center;
`;

const Alert = styled.div`
  padding: 0.875rem 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  animation: ${fadeIn} 0.3s ease-out;
`;

const ErrorAlert = styled(Alert)`
  background-color: #fed7d7;
  color: #c53030;
  border: 1px solid #feb2b2;
`;

const SuccessAlert = styled(Alert)`
  background-color: #c6f6d5;
  color: #2d7d32;
  border: 1px solid #9ae6b4;
`;

const Button = styled.button`
  width: 100%;
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
  }
`;

const Spinner = styled.span`
  width: 1rem;
  height: 1rem;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
  margin-right: 0.5rem;
`;

const AuthLinks = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 1.5rem;
  gap: 0.75rem;

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 0.5rem;
  }
`;

const AuthLink = styled(Link)`
  color: #667eea;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: color 0.3s ease;

  &:hover {
    color: #764ba2;
    text-decoration: underline;
  }
`;

// Main Component - UPDATED WITH COMPLETE API INTEGRATION
export default function NewPasswordPage() {
  const { uid, token } = useParams(); // Get uid and token from URL parameters
  
  useEffect(() => {
    document.title = "Set New Password";
  }, []);

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [tokenValid, setTokenValid] = useState(true); // Assume token is valid initially

  const navigate = useNavigate();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");
    if (accessToken) {
      navigate("/dashboard");
    }
  }, [navigate]);

  // Check if token and uid are present in URL
  useEffect(() => {
    if (!uid || !token) {
      setError("Invalid or missing reset link. Please request a new password reset.");
      setTokenValid(false);
    }
  }, [uid, token]);

  const toggleNewPasswordVisibility = () => {
    setShowNewPassword((prev) => !prev);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword((prev) => !prev);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Clear general error when user makes changes
    if (error) setError("");
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.newPassword) {
      errors.newPassword = "New password is required";
    } else if (formData.newPassword.length < 6) {
      errors.newPassword = "Password must be at least 6 characters";
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (formData.newPassword !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/password-reset/confirm/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            uid: uid,
            token: token,
            new_password: formData.newPassword,
            confirm_password: formData.confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Password update failed"
        );
      }

      // Success case
      setSuccess("Password has been successfully updated! Redirecting to login...");

      // Clear form
      setFormData({
        newPassword: "",
        confirmPassword: "",
      });

      // Redirect to login page after delay
      setTimeout(() => {
        navigate("/login");
      }, 5000);

    } catch (err) {
      console.error("Password update error:", err);
      setError(
        err.message ||
          "Failed to update password. The reset link may have expired. Please request a new password reset."
      );
    } finally {
      setLoading(false);
    }
  };

  // If token is invalid, show error message
  if (!tokenValid) {
    return (
      <Container>
        <Card>
          <CardHeader>
            <IconContainer>
              <HeaderIcon icon={faKey} />
            </IconContainer>
            <Title>Invalid Reset Link</Title>
            <Subtitle>
              The password reset link is invalid or has expired.
            </Subtitle>
          </CardHeader>

          <div>
            <ErrorAlert role="alert">
              <FontAwesomeIcon
                icon={faCircleExclamation}
                style={{ marginRight: "8px" }}
              />
              {error}
            </ErrorAlert>

            <AuthLinks>
              <AuthLink to="/forget-password">Request New Reset Link</AuthLink>
              <AuthLink to="/login">Back to Login</AuthLink>
            </AuthLinks>
          </div>
        </Card>
      </Container>
    );
  }

  return (
    <Container>
      <Card>
        <CardHeader>
          <IconContainer>
            <HeaderIcon icon={faKey} />
          </IconContainer>
          <Title>Set New Password</Title>
          <Subtitle>
            Create a new password for your account
          </Subtitle>
        </CardHeader>

        <div>
          {error && (
            <ErrorAlert role="alert">
              <FontAwesomeIcon
                icon={faCircleExclamation}
                style={{ marginRight: "8px" }}
              />
              {error}
            </ErrorAlert>
          )}

          {success && <SuccessAlert role="alert">{success}</SuccessAlert>}

          <form onSubmit={handleSubmit} noValidate>
            <FormGroup>
              <Label htmlFor="newPassword">
                <InputIcon icon={faLock} />
                New Password
              </Label>
              <InputGroup>
                <Input
                  type={showNewPassword ? "text" : "password"}
                  id="newPassword"
                  name="newPassword"
                  hasError={!!validationErrors.newPassword}
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                  autoComplete="off"
                  style={{ 
                    borderRight: 'none', 
                    borderRadius: '8px 0 0 8px' 
                  }}
                />
                <PasswordToggle onClick={toggleNewPasswordVisibility}>
                  <FontAwesomeIcon icon={showNewPassword ? faEye : faEyeSlash} />
                </PasswordToggle>
              </InputGroup>
              {validationErrors.newPassword && (
                <ValidationError>{validationErrors.newPassword}</ValidationError>
              )}
            </FormGroup>

            <FormGroup>
              <Label htmlFor="confirmPassword">
                <InputIcon icon={faLock} />
                Confirm New Password
              </Label>
              <InputGroup>
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  hasError={!!validationErrors.confirmPassword}
                  placeholder="Confirm new password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                  style={{ 
                    borderRight: 'none', 
                    borderRadius: '8px 0 0 8px' 
                  }}
                />
                <PasswordToggle onClick={toggleConfirmPasswordVisibility}>
                  <FontAwesomeIcon icon={showConfirmPassword ? faEye : faEyeSlash} />
                </PasswordToggle>
              </InputGroup>
              {validationErrors.confirmPassword && (
                <ValidationError>{validationErrors.confirmPassword}</ValidationError>
              )}
            </FormGroup>

            <Button type="submit" disabled={loading || !tokenValid}>
              {loading ? (
                <>
                  <Spinner />
                  Updating Password...
                </>
              ) : (
                "Update Password"
              )}
            </Button>
          </form>

          <AuthLinks>
            <AuthLink to="/login">Back to Login</AuthLink>
          </AuthLinks>
        </div>
      </Card>
    </Container>
  );
}