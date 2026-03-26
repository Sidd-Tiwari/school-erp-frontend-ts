const STORAGE_KEY = 'school-erp-auth';

type PersistedAuth = {
  refreshToken: string;
};

export const authStorage = {
  get(): PersistedAuth | null {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as PersistedAuth;
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
  },

  setRefreshToken(refreshToken: string) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ refreshToken }));
  },

  clear() {
    sessionStorage.removeItem(STORAGE_KEY);
  }
};
