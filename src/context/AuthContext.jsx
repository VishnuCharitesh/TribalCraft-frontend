import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_BASE_URL = 'http://localhost:8080/api';

const parseJsonResponse = async (response) => {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('tribal_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await parseJsonResponse(response);
      if (!response.ok) {
        const message = data?.message || "Invalid credentials";
        return {
          success: false,
          message
        };
      }

      const userPayload = data.user || data;
      if (userPayload.role === 'artisan' && userPayload.approved === false) {
        return {
          success: false,
          message: 'Your artisan account is still pending approval.'
        };
      }

      const fullUser = {
        ...userPayload,
        token: data.token || userPayload.token || null
      };

      setUser(fullUser);
      localStorage.setItem('tribal_user', JSON.stringify(fullUser));

      return {
        success: true,
        user: fullUser
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || 'Login failed. Please try again.'
      };
    }
  };

  const verifyOtp = async (email, otp, tempUser) => {
    if (!tempUser) {
      return false;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });

      const data = await parseJsonResponse(response);
      if (!response.ok || !data.success) {
        return false;
      }

      const fullUser = {
        ...(data.user || tempUser),
        token: data.token
      };

      setUser(fullUser);
      localStorage.setItem('tribal_user', JSON.stringify(fullUser));
      return true;
    } catch (error) {
      return false;
    }
  };

const signup = async (userData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(userData)
    });

    const data = await parseJsonResponse(response);
    if (!response.ok) {
      const rawMessage = data?.message || data?.error || data?.raw || response.statusText || 'Signup failed.';
      const message = `${response.status} - ${rawMessage}`;
      console.error('Signup failed', response.status, rawMessage, data);
      return { success: false, message };
    }

    return { success: true, data };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tribal_user');
  };

  const updateProfile = async (updatedData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${user.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(updatedData)
      });
      
      if (response.ok) {
        const updatedUser = await parseJsonResponse(response);
        const fullUser = { ...updatedUser, token: user.token };
        setUser(fullUser);
        localStorage.setItem('tribal_user', JSON.stringify(fullUser));
        return { success: true };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  };

  const getAllUsers = async () => {
    if (!user || user.role !== 'admin') return [];
    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (response.ok) {
        return await parseJsonResponse(response);
      }
      return [];
    } catch (error) {
      return [];
    }
  };

  const deleteUser = async (userId) => {
    if (!user || user.role !== 'admin') return { success: false };
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      return { success: response.ok };
    } catch (error) {
      return { success: false };
    }
  };

  const value = {
    user,
    loading,
    login,
    verifyOtp,
    signup,
    logout,
    updateProfile,
    getAllUsers,
    deleteUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
