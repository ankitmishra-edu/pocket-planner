import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if the user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        
        // Check if token is expired
        if (decoded.exp * 1000 < Date.now()) {
          console.log('Token expired, logging out');
          logout();
          return;
        }
        
        // Get user details
        getUserDetails(token);
      } catch (err) {
        console.error('Error decoding token:', err);
        logout();
      }
    } else {
      setLoading(false);
    }
  }, []);

  const getUserDetails = async (token) => {
    try {
      const res = await axios.get('/api/users/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setCurrentUser(res.data);
      setError(null);
    } catch (err) {
      console.error('Error getting user details:', err);
      setError(err.response?.data?.message || 'Failed to get user details');
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const res = await axios.post('/api/auth/login', { email, password });
      
      const { token } = res.data;
      localStorage.setItem('token', token);
      
      // Get user details
      await getUserDetails(token);
      
      return true;
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Invalid login credentials');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
  };

  const hasPermission = (permission) => {
    if (!currentUser) return false;
    
    // SuperAdmin and Admin have all permissions
    if (currentUser.role === 'SuperAdmin' || currentUser.role === 'Admin') {
      return true;
    }
    
    // Check specific permissions for Members
    return currentUser.permissions && currentUser.permissions.includes(permission);
  };

  const value = {
    currentUser,
    loading,
    error,
    login,
    logout,
    hasPermission
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
