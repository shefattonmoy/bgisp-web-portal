// components/SessionManager.jsx
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSessionTimeout } from '../hooks/useSessionTimeout';
import SessionTimeoutModal from './SessionTimeoutModal';

export default function SessionManager() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showWarning, setShowWarning] = useState(false);

  // Set session timeout to 15 minutes (900 seconds)
  const { timeLeft, formatTime, resetTimer } = useSessionTimeout(15, () => {
    // Handle session timeout
    const logoutPath = logout('Session timed out due to inactivity.');
    navigate(logoutPath.pathname, logoutPath.state);
  });

  // Show warning when 1 minute left
  useEffect(() => {
    if (timeLeft <= 60 && timeLeft > 0 && currentUser && !showWarning) {
      setShowWarning(true);
    }
  }, [timeLeft, currentUser, showWarning]);

  const handleContinue = () => {
    resetTimer();
    setShowWarning(false);
  };

  const handleLogout = () => {
    const logoutPath = logout();
    setShowWarning(false);
    navigate(logoutPath.pathname, logoutPath.state);
  };

  // Don't show on login page
  if (location.pathname === '/login') {
    return null;
  }

  return (
    <>
      {showWarning && currentUser && (
        <SessionTimeoutModal
          timeLeft={timeLeft}
          formatTime={formatTime}
          onContinue={handleContinue}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}