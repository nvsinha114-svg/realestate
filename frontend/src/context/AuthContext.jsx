import React, { createContext, useState, useEffect, useContext } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already saved in localStorage
    const savedUser = localStorage.getItem('aura_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('aura_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await authApi.signin(email, password);
      return response;
    } finally {
      setLoading(false);
    }
  };

  const verifyLoginOtp = async (email, otp, selectedRoleOverride) => {
    setLoading(true);
    try {
      const response = await authApi.verifyLoginOtp(email, otp);
      const userData = response.user;
      if (userData) {
        if (selectedRoleOverride) {
          userData.role = selectedRoleOverride;
        } else if (userData.username && userData.username.toLowerCase().includes('admin')) {
          userData.role = 'ADMIN';
        } else if (userData.username && userData.username.toLowerCase().includes('registrar')) {
          userData.role = 'REGISTRAR';
        } else if (!userData.role) {
          userData.role = 'USER';
        }
        
        setUser(userData);
        localStorage.setItem('aura_user', JSON.stringify(userData));
        return userData;
      }
      throw new Error(response.message || 'Login OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const signup = async (username, email, password) => {
    setLoading(true);
    try {
      return await authApi.signup(username, email, password);
    } finally {
      setLoading(false);
    }
  };

  const verifyRegistrationOtp = async (email, otp) => {
    setLoading(true);
    try {
      return await authApi.verifyRegistrationOtp(email, otp);
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async (email, purpose) => {
    setLoading(true);
    try {
      return await authApi.resendOtp(email, purpose);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authApi.signout();
    } catch (e) {
      console.error('Signout failed', e);
    } finally {
      setUser(null);
      localStorage.removeItem('aura_user');
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      verifyLoginOtp,
      signup,
      verifyRegistrationOtp,
      resendOtp,
      logout,
      setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
