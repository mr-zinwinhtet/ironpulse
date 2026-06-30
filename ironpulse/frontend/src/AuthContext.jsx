import React, { createContext, useContext, useState, useEffect } from 'react';
import API from './api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [gym, setGym] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    try {
      const [userRes, gymRes] = await Promise.all([
        API.get('/me'),
        API.get('/gym/status')
      ]);
      setUser(userRes.data);
      setGym(gymRes.data);
    } catch (err) {
      setUser(null);
      setGym(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (localStorage.getItem('token')) {
      fetchStatus();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);
    const res = await API.post('/token', params);
    localStorage.setItem('token', res.data.access_token);
    await fetchStatus();
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setGym(null);
  };

  const activate = async (key) => {
    await API.post('/licenses/activate', { key });
    await fetchStatus();
  };

  return (
    <AuthContext.Provider value={{ user, gym, loading, login, logout, activate }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
