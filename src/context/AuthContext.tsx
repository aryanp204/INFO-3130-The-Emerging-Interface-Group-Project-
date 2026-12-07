import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  safeReadStorage,
  safeRemoveStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from '../services/storageService';
import type { UserProfile } from '../types/banking';

interface AuthSession {
  authenticated: boolean;
  email: string;
  rememberMe: boolean;
  language: 'EN' | 'FR';
}

interface AuthContextValue {
  isAuthenticated: boolean;
  user: UserProfile;
  rememberedEmail: string;
  signIn: (
    email: string,
    password: string,
    rememberMe: boolean
  ) => { ok: boolean; error?: string };
  signOut: () => void;
  toggleLanguage: () => void;
}

const DEMO_EMAIL = 'alex.morgan@example.ca';
const DEMO_PASS = 'Demo1234';

const DEFAULT_USER: UserProfile = {
  firstName: 'Alex',
  lastName: 'Morgan',
  fullName: 'Alex Morgan',
  email: DEMO_EMAIL,
  initials: 'AM',
  language: 'EN',
};

function isValidSession(val: unknown): val is AuthSession {
  if (!val || typeof val !== 'object') return false;
  const obj = val as Record<string, unknown>;
  return (
    typeof obj.authenticated === 'boolean' &&
    typeof obj.email === 'string' &&
    typeof obj.rememberMe === 'boolean' &&
    (obj.language === 'EN' || obj.language === 'FR')
  );
}

function readInitialSession(): AuthSession | null {
  const local = safeReadStorage<AuthSession | null>(
    STORAGE_KEYS.AUTH_SESSION,
    null,
    (v): v is AuthSession | null => v === null || isValidSession(v),
    'local'
  );
  if (local && local.authenticated) return local;

  const session = safeReadStorage<AuthSession | null>(
    STORAGE_KEYS.AUTH_SESSION,
    null,
    (v): v is AuthSession | null => v === null || isValidSession(v),
    'session'
  );
  if (session && session.authenticated) return session;
  return null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readInitialSession());
  const [language, setLanguage] = useState<'EN' | 'FR'>(() => {
    const initial = readInitialSession();
    return initial?.language ?? 'EN';
  });

  const signIn = useCallback(
    (email: string, password: string, rememberMe: boolean) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== DEMO_EMAIL || password !== DEMO_PASS) {
        return {
          ok: false,
          error:
            'Incorrect email or password. Use demo credentials: alex.morgan@example.ca / Demo1234.',
        };
      }

      const nextSession: AuthSession = {
        authenticated: true,
        email: DEMO_EMAIL,
        rememberMe,
        language,
      };

      safeRemoveStorage(STORAGE_KEYS.AUTH_SESSION, 'both');
      safeWriteStorage(
        STORAGE_KEYS.AUTH_SESSION,
        nextSession,
        rememberMe ? 'local' : 'session'
      );
      setSession(nextSession);
      return { ok: true };
    },
    [language]
  );

  const signOut = useCallback(() => {
    safeRemoveStorage(STORAGE_KEYS.AUTH_SESSION, 'both');
    setSession(null);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const next = prev === 'EN' ? 'FR' : 'EN';
      setSession((curr) => {
        if (!curr) return curr;
        const updated: AuthSession = { ...curr, language: next };
        safeWriteStorage(
          STORAGE_KEYS.AUTH_SESSION,
          updated,
          curr.rememberMe ? 'local' : 'session'
        );
        return updated;
      });
      return next;
    });
  }, []);

  const user: UserProfile = {
    ...DEFAULT_USER,
    language,
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(session?.authenticated),
        user,
        rememberedEmail: session?.email ?? DEMO_EMAIL,
        signIn,
        signOut,
        toggleLanguage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
