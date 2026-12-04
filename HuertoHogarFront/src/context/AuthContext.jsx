/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useCallback } from 'react';
import { AUTH_API } from '../config/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hh_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('hh_token') || null);

  useEffect(() => {
    if (user && token) {
      localStorage.setItem('hh_user', JSON.stringify(user));
      localStorage.setItem('hh_token', token);
    } else {
      localStorage.removeItem('hh_user');
      localStorage.removeItem('hh_token');
    }
  }, [user, token]);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  const refreshSession = useCallback(async (overrideToken) => {
    const activeToken = overrideToken || localStorage.getItem('hh_token');
    if (!activeToken) {
      return false;
    }
    try {
      const res = await fetch(`${AUTH_API}/refresh`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` },
      });

      if (res.status === 401 || res.status === 403) {
        logout();
        return false;
      }

      if (!res.ok) {
        return false;
      }

      const data = await res.json();
      setToken(data.token);
      setUser({
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
        puntos: data.puntos,
      });
      return true;
    } catch {
      return false;
    }
  }, [logout]);

  // Verifica y renueva el token guardado al recargar la pagina
  useEffect(() => {
    const savedToken = localStorage.getItem('hh_token');
    if (savedToken) {
      refreshSession(savedToken);
    }
  }, [refreshSession]);

  const login = async (email, password) => {
    try {
      const res = await fetch(`${AUTH_API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err.message || 'Correo o contrasena incorrectos' };
      }

      const data = await res.json();
      const userData = { id: data.id, name: data.name, email: data.email, role: data.role, puntos: data.puntos };
      setToken(data.token);
      setUser(userData);
      return { success: true, user: userData };
    } catch {
      return { success: false, message: 'No se pudo conectar con el servidor. Verifica que el backend este activo.' };
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await fetch(`${AUTH_API}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err.message || 'No se pudo completar el registro.' };
      }

      return await login(email, password);
    } catch {
      return { success: false, message: 'No se pudo conectar con el servidor. Verifica que el backend este activo.' };
    }
  };

  const updateUser = useCallback((partial) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  }, []);

  const authHeader = useCallback(() => (token ? { Authorization: `Bearer ${token}` } : {}), [token]);

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, refreshSession, updateUser, authHeader }}>
      {children}
    </AuthContext.Provider>
  );
};
