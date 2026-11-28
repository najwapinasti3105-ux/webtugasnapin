import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import LoginPage from './components/LoginPage';
import { getAuthStatus, loginUser, registerUser, logoutUser } from './services/api';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthGate({ children }) {
  const [state, setState] = useState({ loading: true, user: null, hasUsers: true, error: '' });

  const refresh = useCallback(async () => {
    try {
      const status = await getAuthStatus();
      setState({
        loading: false,
        user: status.authenticated ? status.username : null,
        hasUsers: status.hasUsers,
        error: ''
      });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: 'Tidak dapat terhubung ke server. Pastikan server sudah berjalan.' }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Sesi habis (401 dari API mana pun) -> kembali ke halaman login
  useEffect(() => {
    const onUnauthorized = () => setState((s) => (s.user ? { ...s, user: null } : s));
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  const login = async (username, password) => {
    const res = await loginUser(username, password);
    setState({ loading: false, user: res.username, hasUsers: true, error: '' });
  };

  const register = async (username, password) => {
    const res = await registerUser(username, password);
    setState({ loading: false, user: res.username, hasUsers: true, error: '' });
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (_) {}
    setState((s) => ({ ...s, user: null }));
  };

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!state.user) {
    return (
      <LoginPage
        hasUsers={state.hasUsers}
        serverError={state.error}
        onLogin={login}
        onRegister={register}
        onRetry={refresh}
      />
    );
  }

  return (
    <AuthContext.Provider value={{ user: state.user, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
