// src/middleware/RequireFocalPoint.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const RequireFocalPoint = ({ children }) => {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Focal points can be 'admin', 'mod', or 'fp'
  const allowedRoles = ['admin', 'mod', 'fp'];
  if (!allowedRoles.includes(currentUser.user_role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};