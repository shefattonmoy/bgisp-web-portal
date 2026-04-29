// LoginPage.jsx - User Login Page
import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "../../contexts/AuthContext";
import {
  faUser,
  faLock,
  faUserCircle,
  faEye,
  faEyeSlash,
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate, Link, useLocation } from "react-router-dom"; // Add useLocation
import styled, { keyframes } from "styled-components";

// Styled Components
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

const CheckboxContainer = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const Checkbox = styled.input`
  margin-right: 0.5rem;
  width: 1rem;
  height: 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 4px;
  cursor: pointer;

  &:checked {
    background-color: #667eea;
    border-color: #667eea;
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const CheckboxLabel = styled.label`
  color: #4a5568;
  font-size: 0.95rem;
  cursor: pointer;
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
  flex-wrap: wrap;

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

// Main Component
export default function LoginPage() {
  useEffect(() => {
    document.title = "Login";
  }, []);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // This line already exists

  // Get the redirect path from location state or default to dashboard
  const from = location.state?.from?.pathname || "/dashboard"; // This line already exists

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    rememberMe: true,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  // Add this: Check for session timeout message from redirect
  useEffect(() => {
    if (location.state?.message) {
      setError(location.state.message);

      // Clear the state to prevent showing on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Redirect to the saved path if already logged in
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      navigate(from, { replace: true }); // Use 'from' here
    }
  }, [navigate, from]); // Add 'from' to dependencies

  // Rest of your component remains exactly the same...
  const togglePasswordVisibility = (e) => {
    e.preventDefault();
    setShowPassword(!showPassword);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Clear general error when user makes changes
    // ADD THIS: Also clear session timeout errors when user starts typing
    if (error) setError("");
  };

  // The rest of your component remains exactly the same...
  const validateForm = () => {
    const errors = {};

    if (!formData.username.trim()) {
      errors.username = "Username is required";
    }

    if (!formData.password) {
      errors.password = "Password is required";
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

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/login/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: formData.username,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed");
      }

      // Store tokens locally
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);

      // Call the original login function from context
      login(data);

      // Redirect to the page user came from OR dashboard
      navigate(from, { replace: true }); // Use 'from' here
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Card>
        <CardHeader>
          <IconContainer>
            <HeaderIcon icon={faUserCircle} />
          </IconContainer>
          <Title>Welcome Back</Title>
          <Subtitle>Sign in to your account to continue</Subtitle>
        </CardHeader>

        <div>
          {/* This error display will now show session timeout messages too */}
          {error && (
            <ErrorAlert role="alert">
              <FontAwesomeIcon
                icon={faCircleExclamation}
                style={{ marginRight: "8px" }}
              />
              {error}
            </ErrorAlert>
          )}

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
                autoComplete="off"
              />
              {validationErrors.username && (
                <ValidationError>{validationErrors.username}</ValidationError>
              )}
            </FormGroup>

            <FormGroup>
              <Label htmlFor="password">
                <InputIcon icon={faLock} />
                Password
              </Label>
              <InputGroup>
                <Input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  hasError={!!validationErrors.password}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                  autoComplete="current-password"
                  style={{
                    borderRight: "none",
                    borderRadius: "8px 0 0 8px",
                  }}
                />
                <PasswordToggle onClick={togglePasswordVisibility}>
                  <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
                </PasswordToggle>
              </InputGroup>
              {validationErrors.password && (
                <ValidationError>{validationErrors.password}</ValidationError>
              )}
            </FormGroup>

            <CheckboxContainer>
              <Checkbox
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                disabled={loading}
              />
              <CheckboxLabel htmlFor="rememberMe">Remember Me</CheckboxLabel>
            </CheckboxContainer>

            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner />
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </Button>
          </form>

          <AuthLinks>
            <AuthLink to="/register">Create New Account</AuthLink>
            <Divider>•</Divider>
            <AuthLink to="/forget-password">Forgot Password?</AuthLink>
          </AuthLinks>
        </div>
      </Card>
    </Container>
  );
}