// hooks/useSessionTimeout.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

export const useSessionTimeout = (timeoutMinutes = 15, onTimeout) => {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(timeoutMinutes * 60);
  const timerRef = useRef(null);
  const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
  
  const resetTimer = useCallback(() => {
    setTimeLeft(timeoutMinutes * 60);
  }, [timeoutMinutes]);

  const checkTokenExpiration = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const currentTime = Date.now() / 1000;
        
        if (decoded.exp < currentTime) {
          // Token expired
          if (onTimeout) onTimeout();
          navigate('/login', { 
            state: { 
              message: 'Session expired. Please login again.',
              sessionTimeout: true 
            } 
          });
          return false;
        }
        return true;
      } catch (error) {
        console.error('Token check failed:', error);
        return false;
      }
    }
    return false;
  }, [navigate, onTimeout]);

  useEffect(() => {
    // Initial token check
    checkTokenExpiration();

    // Set up activity listeners
    const handleActivity = () => {
      resetTimer();
    };

    activityEvents.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    // Set up the timer
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Time's up
          clearInterval(timerRef.current);
          
          // Check token before redirecting
          const tokenValid = checkTokenExpiration();
          if (!tokenValid) {
            // Token already expired or invalid
            return 0;
          }
          
          // Logout due to inactivity
          if (onTimeout) onTimeout();
          navigate('/login', { 
            state: { 
              message: 'Session timed out due to inactivity.',
              sessionTimeout: true 
            } 
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Set up token expiration check every minute
    const tokenCheckInterval = setInterval(() => {
      checkTokenExpiration();
    }, 60000); // Check every minute

    return () => {
      clearInterval(timerRef.current);
      clearInterval(tokenCheckInterval);
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [resetTimer, checkTokenExpiration, navigate, onTimeout, activityEvents]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return { timeLeft, formatTime, resetTimer };
};