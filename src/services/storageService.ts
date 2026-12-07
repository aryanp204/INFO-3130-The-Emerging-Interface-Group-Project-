const STORAGE_PREFIX = 'nova_bank_v1_';

export const STORAGE_KEYS = {
  AUTH_SESSION: `${STORAGE_PREFIX}auth_session`,
  ACCOUNTS: `${STORAGE_PREFIX}accounts`,
  TRANSACTIONS: `${STORAGE_PREFIX}transactions`,
  RECIPIENTS: `${STORAGE_PREFIX}recipients`,
  TRANSFERS: `${STORAGE_PREFIX}transfers`,
  CHAT_MESSAGES: `${STORAGE_PREFIX}chat_messages`,
  A11Y_PREFS: `${STORAGE_PREFIX}a11y_prefs`,
  BALANCE_VISIBLE: `${STORAGE_PREFIX}balance_visible`,
} as const;

export function safeReadStorage<T>(
  key: string,
  fallback: T,
  validator?: (parsed: unknown) => parsed is T,
  storageType: 'local' | 'session' = 'local'
): T {
  try {
    const store = storageType === 'session' ? window.sessionStorage : window.localStorage;
    const raw = store.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      store.removeItem(key);
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(
  key: string,
  value: T,
  storageType: 'local' | 'session' = 'local'
): void {
  try {
    const store = storageType === 'session' ? window.sessionStorage : window.localStorage;
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private mode storage errors gracefully
  }
}

export function safeRemoveStorage(
  key: string,
  storageType: 'local' | 'session' | 'both' = 'local'
): void {
  try {
    if (storageType === 'local' || storageType === 'both') {
      window.localStorage.removeItem(key);
    }
    if (storageType === 'session' || storageType === 'both') {
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage removal errors
  }
}
