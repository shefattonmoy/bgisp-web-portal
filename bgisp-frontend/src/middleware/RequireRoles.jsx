// src/middleware/RequireRoles.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const RequireRoles = ({ children, roles = [] }) => {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!roles.includes(currentUser.user_role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};