import { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') ?? null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  async function login(email, password) {
    const data = await apiFetch('/api/auth/login', { method: 'POST', body: { email, password } });
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  async function activate(email, password) {
    const data = await apiFetch('/api/auth/activate', { method: 'POST', body: { email, password } });
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  async function me() {
    const data = await apiFetch('/api/auth/me', { method: 'GET', token });
    setUser(data.user);
    return data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, activate, me, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function decodeRole(token) {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    const json = atob(payload);
    return JSON.parse(json).role;
  } catch {
    return null;
  }
}
