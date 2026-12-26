import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('college_sims_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('college_sims_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifyUser() {
      if (token) {
        try {
          const res = await apiRequest('/auth/me');
          if (res.success) {
            setUser(res.user);
            localStorage.setItem('college_sims_user', JSON.stringify(res.user));
          }
        } catch (err) {
          console.warn('Session expired or invalid:', err.message);
          logout();
        }
      }
      setLoading(false);
    }
    verifyUser();
  }, [token]);

  const login = async (username, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    if (res.success) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('college_sims_token', res.token);
      localStorage.setItem('college_sims_user', JSON.stringify(res.user));
    }
    return res;
  };

  const demoLogin = async (role) => {
    const res = await apiRequest('/auth/demo-login', {
      method: 'POST',
      body: JSON.stringify({ role })
    });
    if (res.success) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('college_sims_token', res.token);
      localStorage.setItem('college_sims_user', JSON.stringify(res.user));
    }
    return res;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('college_sims_token');
    localStorage.removeItem('college_sims_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
