import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/services';

const AuthContext = createContext(null);

export function getHomeRouteForRole(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'DEPARTMENT_OFFICER':
      return '/officer';
    case 'CITIZEN':
    default:
      return '/citizen';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('smartcity_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('smartcity_token'));
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem('smartcity_token');
    localStorage.removeItem('smartcity_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const onUnauthorized = () => clearSession();
    window.addEventListener('smartcity:unauthorized', onUnauthorized);
    return () => window.removeEventListener('smartcity:unauthorized', onUnauthorized);
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const me = await authApi.me();
        if (active) {
          setUser(me);
          localStorage.setItem('smartcity_user', JSON.stringify(me));
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [token, clearSession]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    localStorage.setItem('smartcity_token', res.token);
    localStorage.setItem('smartcity_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    localStorage.setItem('smartcity_token', res.token);
    localStorage.setItem('smartcity_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const refreshUser = async () => {
    const me = await authApi.me();
    setUser(me);
    localStorage.setItem('smartcity_user', JSON.stringify(me));
    return me;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
