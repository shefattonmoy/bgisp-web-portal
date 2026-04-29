// src/context/AuthContext.jsx (Enhanced version)
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  const checkTokenExpiration = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const currentTime = Date.now() / 1000;
        
        // Check if token expires in less than 5 minutes
        const expiresSoon = decoded.exp - currentTime < 300; // 5 minutes
        
        return {
          valid: decoded.exp > currentTime,
          expiresSoon,
          expiresAt: decoded.exp * 1000 // Convert to milliseconds
        };
      } catch (error) {
        console.error('Token decoding failed:', error);
        return { valid: false, expiresSoon: false };
      }
    }
    return { valid: false, expiresSoon: false };
  }, []);

  const refreshToken = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) throw new Error('No refresh token');
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      if (!response.ok) throw new Error('Token refresh failed');
      
      const data = await response.json();
      localStorage.setItem('access_token', data.access);
      
      const decoded = jwtDecode(data.access);
      setCurrentUser({
        username: decoded.username,
        user_role: decoded.user_role,
        email: decoded.email,
        exp: decoded.exp
      });
      
      return true;
    } catch (error) {
      console.error('Token refresh error:', error);
      logout();
      return false;
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const tokenStatus = checkTokenExpiration();
        
        if (!tokenStatus.valid) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          setSessionExpired(true);
        } else {
          setCurrentUser({
            username: decoded.username,
            user_role: decoded.user_role,
            email: decoded.email,
            exp: decoded.exp
          });
          
          // Set up token refresh before expiration
          if (tokenStatus.expiresSoon) {
            refreshToken();
          }
        }
      } catch (error) {
        console.error('Token decoding failed:', error);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      }
    }
    setLoading(false);
  }, [checkTokenExpiration]);

  const login = (tokenData) => {
    localStorage.setItem('access_token', tokenData.access);
    localStorage.setItem('refresh_token', tokenData.refresh);
    
    const decoded = jwtDecode(tokenData.access);
    setCurrentUser({
      username: decoded.username,
      user_role: decoded.user_role,
      email: decoded.email,
      exp: decoded.exp
    });
    setSessionExpired(false);
  };

  const logout = (message = 'Logged out successfully') => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setCurrentUser(null);
    setSessionExpired(true);
    
    // Return to login with message
    return {
      pathname: '/login',
      state: { 
        message,
        sessionTimeout: message.includes('Session') 
      }
    };
  };

  // Role-based helper methods
  const hasRole = (roles) => {
    if (!currentUser) return false;
    if (Array.isArray(roles)) {
      return roles.includes(currentUser.user_role);
    }
    return currentUser.user_role === roles;
  };

  const isAdmin = currentUser?.user_role === 'admin';
  const isMod = currentUser?.user_role === 'admin' || currentUser?.user_role === 'mod';
  const isFocalPoint = ['admin', 'mod', 'fp'].includes(currentUser?.user_role);
  const isAuthenticated = !!currentUser;

  const value = {
    currentUser,
    login,
    logout,
    refreshToken,
    checkTokenExpiration,
    sessionExpired,
    setSessionExpired,
    // Role helpers
    hasRole,
    isAdmin,
    isMod,
    isFocalPoint,
    isAuthenticated
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}