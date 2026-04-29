// src/middleware/RequireAdmin.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const RequireAdmin = ({ children }) => {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (currentUser.user_role !== 'admin') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};