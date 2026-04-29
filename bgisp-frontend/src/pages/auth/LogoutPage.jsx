import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LogoutPage() {
    const navigate = useNavigate();

    useEffect(() => {
        const logout = async () => {
            try {
                const refreshToken = localStorage.getItem('refresh_token');
                const accessToken = localStorage.getItem('access_token');
                
                if (!refreshToken) {
                    throw new Error('No refresh token found');
                }

                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/logout/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}`
                    },
                    body: JSON.stringify({
                        refresh: refreshToken
                    })
                });

                const data = await response.json();
                
                // Consider both 200 (success) and 200 (already logged out) as successful
                if (response.ok || data.detail?.includes("Already logged out")) {
                    // Clear storage and redirect
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    navigate('/login');
                } else {
                    throw new Error(data.detail || 'Logout failed');
                }
                
            } catch (error) {
                console.error('Logout error:', error.message);
                // Ensure cleanup even if API fails
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                navigate('/login');
            }
        };

        logout();
    }, [navigate]);

    return (
        <div className="container text-center mt-5">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Logging out...</p>
        </div>
    );
}