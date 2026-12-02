import type { Creature } from '../types/creature.ts';

const GUEST_FAVORITES_KEY = 'starpaws_guest_favorites';
const LEGACY_TOKEN_KEY = 'starpaws_auth_token';

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
}

/** Centralized browser storage wrapper used across Redux and API services. */
export const storageService = {
  getGuestFavorites(): Creature[] {
    const raw = safeGetItem(GUEST_FAVORITES_KEY);
    if (!raw) {
      return [];
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Creature[]) : [];
    } catch {
      return [];
    }
  },

  setGuestFavorites(creatures: Creature[]): void {
    safeSetItem(GUEST_FAVORITES_KEY, JSON.stringify(creatures));
  },

  clearGuestFavorites(): void {
    safeRemoveItem(GUEST_FAVORITES_KEY);
  },

  /** Removes JWTs left in localStorage by the pre-cookie-auth build. */
  clearLegacyToken(): void {
    safeRemoveItem(LEGACY_TOKEN_KEY);
  },
};
