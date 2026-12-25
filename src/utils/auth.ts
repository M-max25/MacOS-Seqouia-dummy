export const CORRECT_PASSWORD = 'alex2026';

export const PASSWORD_HINT = 'Hint: "alex" followed by the current year (2026).';

export const AVATAR_STORAGE_KEY = 'macos_sequoia_avatar_v1';

export function verifyLockPassword(input: string): boolean {
  return input === CORRECT_PASSWORD;
}

export function loadCustomAvatar(): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const val = window.localStorage.getItem(AVATAR_STORAGE_KEY);
    return val && val.startsWith('data:image/') ? val : null;
  } catch {
    return null;
  }
}

export function saveCustomAvatar(dataUrl: string | null): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    if (dataUrl) {
      window.localStorage.setItem(AVATAR_STORAGE_KEY, dataUrl);
    } else {
      window.localStorage.removeItem(AVATAR_STORAGE_KEY);
    }
  } catch {
    // ignore quota errors
  }
}
