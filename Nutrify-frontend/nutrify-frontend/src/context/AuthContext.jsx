import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../api/client.js';
import { decodeToken } from '../utils/jwt.js';

const AuthContext = createContext(null);
const NAME_KEY = 'nutrify.name';

function userFromToken(token) {
  const p = token && decodeToken(token);
  if (!p?.id) return null;
  return { id: p.id, role: p.role, email: p.email, name: localStorage.getItem(NAME_KEY) || '' };
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => api.tokenStore.get());
  const [user, setUser] = useState(() => userFromToken(api.tokenStore.get()));

  const logout = useCallback(() => {
    api.tokenStore.clear();
    localStorage.removeItem(NAME_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    api.setUnauthorizedHandler(logout);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const t = await api.login(email, password);
    api.tokenStore.set(t);
    setToken(t);
    setUser(userFromToken(t));
  }, []);

  const rememberName = useCallback((name) => {
    if (!name) return;
    localStorage.setItem(NAME_KEY, name);
    setUser((u) => (u && u.name !== name ? { ...u, name } : u));
  }, []);

  const value = useMemo(
    () => ({ token, user, isAdmin: user?.role === 'admin', login, logout, rememberName }),
    [token, user, login, logout, rememberName],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
