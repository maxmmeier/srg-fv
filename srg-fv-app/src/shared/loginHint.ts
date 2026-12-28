const storageKey = 'srg-fv-login';

// Remembers that somebody logs in with this browser. Only then do public pages
// contact Keycloak, everybody else never gets redirected to it.
export function setLoginHint(isUsed: boolean) {
  try {
    if (isUsed) localStorage.setItem(storageKey, 'true');
    else localStorage.removeItem(storageKey);
  } catch (error) {
    console.warn('Saving the login hint failed:', error);
  }
}

export function hasLoginHint(): boolean {
  try {
    return localStorage.getItem(storageKey) !== null;
  } catch {
    return false;
  }
}
