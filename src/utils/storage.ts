/**
 * Thin localStorage wrapper preserving the exact key names previously written by
 * @react-native-async-storage/async-storage on web so existing user preferences
 * and saved cities migrate with zero data loss.
 */
export const storage = {
  getItem(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota / private browsing errors
    }
  },
  removeItem(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  },
};
