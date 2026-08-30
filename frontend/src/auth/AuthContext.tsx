import React from 'react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type UserState = 'loading' | 'guest' | 'authenticated';

export interface SessionUser {
  id?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  profilePhoto?: string;
  role?: string;
}

interface AuthContextValue {
  status: UserState;
  user: SessionUser | null;
  /** Called after a successful login/register-login with the returned user */
  signIn: (user: SessionUser) => void;
  /** Clears local session mirror; caller decides navigation */
  signOut: () => Promise<void>;
  /** Verifies the session against the server (only meaningful when a marker exists) */
  verify: () => Promise<void>;
}

const SESSION_KEY = 'authorizedUser';

export function isAuthenticated(): boolean {
  return !!sessionStorage.getItem(SESSION_KEY);
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Initialize synchronously from the session mirror to avoid flicker:
  // a known marker means authenticated; its absence means guest immediately.
  const [status, setStatus] = useState<UserState>(() =>
    isAuthenticated() ? 'authenticated' : 'guest'
  );
  const [user, setUser] = useState<SessionUser | null>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const signIn = useCallback((nextUser: SessionUser) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
    setStatus('guest');
  }, []);

  const verify = useCallback(async () => {
    if (!isAuthenticated()) {
      setStatus('guest');
      setUser(null);
      return;
    }
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
          setStatus('authenticated');
          return;
        }
      }
      if (res.status === 401) {
        // Try one silent refresh before demoting to guest
        const refreshRes = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
        if (refreshRes.ok) {
          const retry = await fetch('/api/auth/me', { credentials: 'include' });
          if (retry.ok) {
            const retryData = await retry.json();
            if (retryData.success && retryData.user) {
              setUser(retryData.user);
              sessionStorage.setItem(SESSION_KEY, JSON.stringify(retryData.user));
              setStatus('authenticated');
              return;
            }
          }
        }
      }
      sessionStorage.removeItem(SESSION_KEY);
      setUser(null);
      setStatus('guest');
    } catch {
      // Network failure must NOT log the user out of the UI — keep optimistic state.
    }
  }, []);

  // Keep header in sync with other tabs/windows and avatar updates
  useEffect(() => {
    const sync = () => {
      if (isAuthenticated()) {
        setStatus('authenticated');
        try {
          const raw = sessionStorage.getItem(SESSION_KEY);
          if (raw) setUser(JSON.parse(raw));
        } catch {}
      } else {
        setStatus('guest');
        setUser(null);
      }
    };
    window.addEventListener('storage', sync);
    window.addEventListener('user-avatar-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('user-avatar-updated', sync);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ status, user, signIn, signOut, verify }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
