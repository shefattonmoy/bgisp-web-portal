// hooks/authRedirect.js
import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function useAuthRedirect() {
  const { currentUser, checkTokenExpiration } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser || !checkTokenExpiration().valid) {
      navigate('/login', {
        state: {
          message: 'Session expired. Please login again.',
          sessionTimeout: true
        }
      });
    }
  }, [currentUser, navigate, checkTokenExpiration]);
}