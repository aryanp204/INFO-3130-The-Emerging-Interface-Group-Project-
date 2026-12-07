import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from '../services/storageService';
import type { AccessibilityPreferences } from '../types/banking';

interface AccessibilityContextValue {
  preferences: AccessibilityPreferences;
  isPanelOpen: boolean;
  openPanel: () => void;
  closePanel: () => void;
  togglePanel: () => void;
  toggleLargerText: () => void;
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
  resetPreferences: () => void;
  hasActiveCustomizations: boolean;
}

const DEFAULT_PREFERENCES: AccessibilityPreferences = {
  largerText: false,
  highContrast: false,
  reducedMotion: false,
};

function isValidPrefs(val: unknown): val is AccessibilityPreferences {
  if (!val || typeof val !== 'object') return false;
  const obj = val as Record<string, unknown>;
  return (
    typeof obj.largerText === 'boolean' &&
    typeof obj.highContrast === 'boolean' &&
    typeof obj.reducedMotion === 'boolean'
  );
}

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(
  undefined
);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(() =>
    safeReadStorage(STORAGE_KEYS.A11Y_PREFS, DEFAULT_PREFERENCES, isValidPrefs)
  );
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('a11y-large-text', preferences.largerText);
    root.classList.toggle('a11y-high-contrast', preferences.highContrast);
    root.classList.toggle('a11y-reduced-motion', preferences.reducedMotion);
    safeWriteStorage(STORAGE_KEYS.A11Y_PREFS, preferences);
  }, [preferences]);

  const toggleLargerText = useCallback(() => {
    setPreferences((prev) => ({ ...prev, largerText: !prev.largerText }));
  }, []);

  const toggleHighContrast = useCallback(() => {
    setPreferences((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setPreferences((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  const openPanel = useCallback(() => setIsPanelOpen(true), []);
  const closePanel = useCallback(() => setIsPanelOpen(false), []);
  const togglePanel = useCallback(() => setIsPanelOpen((prev) => !prev), []);

  const hasActiveCustomizations =
    preferences.largerText || preferences.highContrast || preferences.reducedMotion;

  return (
    <AccessibilityContext.Provider
      value={{
        preferences,
        isPanelOpen,
        openPanel,
        closePanel,
        togglePanel,
        toggleLargerText,
        toggleHighContrast,
        toggleReducedMotion,
        resetPreferences,
        hasActiveCustomizations,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return ctx;
}
