// src/middleware/RequireMod.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const RequireMod = ({ children }) => {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Moderators can be either 'admin' or 'mod'
  if (currentUser.user_role !== 'admin' && currentUser.user_role !== 'mod') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};