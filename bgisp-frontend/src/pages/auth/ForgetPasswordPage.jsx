import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faEnvelope,
  faKey,
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate, Link } from "react-router-dom";
import styled, { keyframes } from "styled-components";

// Styled Components (keep your existing styles, they're perfect)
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

const Divider = styled.span`
  color: #cbd5e0;

  @media (max-width: 480px) {
    display: none;
  }
`;

// Main Component - UPDATED API INTEGRATION
export default function ForgetPasswordPage() {
  useEffect(() => {
    document.title = "Reset Password - Account Recovery";
  }, []);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const navigate = useNavigate();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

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

    if (!formData.username.trim()) {
      errors.username = "Username is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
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
        `${import.meta.env.VITE_API_BASE_URL}/api/password-reset/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: formData.username,
            email: formData.email,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        // Handle specific error types from backend
        if (data.error_code === "USERNAME_EMAIL_MISMATCH") {
          throw new Error(
            "The username and email address do not match our records. Please verify your credentials and try again."
          );
        } else if (data.error_code === "MISSING_FIELDS") {
          throw new Error(
            "Both username and email are required to reset your password."
          );
        } else if (data.error_code === "EMAIL_SEND_FAILED") {
          throw new Error(
            "We encountered an issue sending the reset email. Please try again in a few moments."
          );
        }

        throw new Error(
          data.detail ||
            data.message ||
            "Unable to process your request at this time. Please try again later."
        );
      }

      // Success case - use the message from backend or a default one
      setSuccess(
        data.detail ||
          "Password reset instructions have been sent to your email address. Please check your inbox and follow the link to create a new password."
      );

      // Clear form
      setFormData({
        username: "",
        email: "",
      });
    } catch (err) {
      console.error("Password reset error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Card>
        <CardHeader>
          <IconContainer>
            <HeaderIcon icon={faKey} />
          </IconContainer>
          <Title>Reset Your Password</Title>
          <Subtitle>
            Enter your username and email to receive reset instructions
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
              <Label htmlFor="username">
                <InputIcon icon={faUser} />
                Username
              </Label>
              <Input
                type="text"
                id="username"
                name="username"
                hasError={!!validationErrors.username}
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleInputChange}
                disabled={loading}
                required
              />
              {validationErrors.username && (
                <ValidationError>{validationErrors.username}</ValidationError>
              )}
            </FormGroup>

            <FormGroup>
              <Label htmlFor="email">
                <InputIcon icon={faEnvelope} />
                Email Address
              </Label>
              <Input
                type="email"
                id="email"
                name="email"
                hasError={!!validationErrors.email}
                placeholder="Enter your registered email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={loading}
                required
              />
              {validationErrors.email && (
                <ValidationError>{validationErrors.email}</ValidationError>
              )}
            </FormGroup>

            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner />
                  Sending Reset Link...
                </>
              ) : (
                "Send Reset Password Link"
              )}
            </Button>
          </form>

          <AuthLinks>
            <AuthLink to="/login">Back to Login</AuthLink>
            <Divider>•</Divider>
            <AuthLink to="/register">Create New Account</AuthLink>
          </AuthLinks>
        </div>
      </Card>
    </Container>
  );
}
