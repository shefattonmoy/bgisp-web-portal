// components/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children }) {
  const { currentUser, checkTokenExpiration } = useAuth();
  const location = useLocation();

  // Check token validity
  const tokenStatus = checkTokenExpiration();

  if (!currentUser || !tokenStatus.valid) {
    // Redirect to login if not authenticated or token expired
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          message: tokenStatus.expiresSoon ? 'Session expired. Please login again.' : 'Please login to continue'
        }}
        replace
      />
    );
  }

  // Check if token expires soon (less than 5 minutes)
  if (tokenStatus.expiresSoon) {
    // You could show a warning here or auto-refresh
    console.warn('Token expires soon, consider refreshing');
  }

  return children;
}