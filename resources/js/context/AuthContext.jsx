import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);

        // Listen for token expired event from axios interceptor
        const handleAuthExpired = () => {
            setUser(null);
            setToken(null);
        };

        window.addEventListener('auth_expired', handleAuthExpired);
        return () => window.removeEventListener('auth_expired', handleAuthExpired);
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const response = await api.post('/login', { email, password });
            const { user: loggedUser, token: authToken } = response.data;

            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(loggedUser));

            setToken(authToken);
            setUser(loggedUser);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed. Please verify credentials.',
                errors: error.response?.data?.errors || null
            };
        } finally {
            setLoading(false);
        }
    };

    const register = async (name, email, password, password_confirmation) => {
        setLoading(true);
        try {
            const response = await api.post('/register', {
                name,
                email,
                password,
                password_confirmation,
            });
            const { user: registeredUser, token: authToken } = response.data;

            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(registeredUser));

            setToken(authToken);
            setUser(registeredUser);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed.',
                errors: error.response?.data?.errors || null
            };
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        setLoading(true);
        try {
            await api.post('/logout');
        } catch (error) {
            console.error('Logout error on backend', error);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
            setLoading(false);
        }
    };

    const value = {
        user,
        token,
        loading,
        isAuthenticated: !!token,
        isAdmin: user?.role === 'admin',
        isMember: user?.role === 'member',
        login,
        register,
        logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
export default AuthContext;
