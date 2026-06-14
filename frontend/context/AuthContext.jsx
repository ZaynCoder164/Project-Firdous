'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiLogin, apiRegister, apiGetProfile, apiLogout, isLoggedIn, apiGetPermissions } from '../lib/api';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await apiGetProfile();
      if (data && data.id) {
        setUser(data);
        setProfile(data);
        if (data.role === 'manager') {
          const perms = await apiGetPermissions();
          setPermissions((perms || []).map(p => p.permission));
        } else {
          setPermissions([]);
        }
      } else {
        setUser(null);
        setProfile(null);
        setPermissions([]);
      }
    } catch (e) {
      setUser(null);
      setProfile(null);
      setPermissions([]);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn()) {
      fetchProfile().finally(() => setLoading(false));
    } else {
      // No token in localStorage — user is definitely not logged in
      setLoading(false);
    }
  }, [fetchProfile]);

  const signIn = async (email, password) => {
    const result = await apiLogin(email, password);
    if (result.ok) {
      await fetchProfile();
      // Return the fresh user data so the login page can redirect by role
      const fresh = await apiGetProfile();
      return { error: null, user: fresh };
    }
    return { error: result.data.error || 'Login failed', user: null };
  };

  const signUp = async (email, password, fullName) => {
    const result = await apiRegister(email, password, fullName);
    if (result.ok) {
      return { error: null };
    }
    const err = result.data.error;
    if (typeof err === 'object') {
      const firstKey = Object.keys(err)[0];
      const msgs = err[firstKey];
      return { error: Array.isArray(msgs) ? msgs[0] : String(msgs) };
    }
    return { error: err || 'Registration failed' };
  };

  const signOut = async () => {
    apiLogout();
    setUser(null);
    setProfile(null);
    setPermissions([]);
  };

  const refreshProfile = async () => {
    await fetchProfile();
  };

  return (
    <AuthContext.Provider value={{ user, profile, permissions, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
