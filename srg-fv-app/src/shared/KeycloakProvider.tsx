import { PropsWithChildren, useEffect, useRef, useState } from 'react';
import { authContext } from './AuthContext';
import Keycloak from 'keycloak-js';
import { hasLoginHint, setLoginHint } from './loginHint';

function createKeycloak() {
  return new Keycloak({
    url: import.meta.env.VITE_KEYCLOAK_URL as string,
    realm: import.meta.env.VITE_KEYCLOAK_REALM as string,
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT as string,
  });
}

// The check redirects the whole page to Keycloak and back
function needsLoginCheck() {
  return hasLoginHint() || window.location.pathname.startsWith('/mitglieder');
}

// Works without a previous login check, and also after a failed one
async function login() {
  setLoginHint(true);

  const keycloak = createKeycloak();
  await keycloak.init({ checkLoginIframe: false });
  await keycloak.login();
}

export function KeycloakProvider({ children }: PropsWithChildren) {
  const isRun = useRef<boolean>(false);
  const [keycloak, setKeycloak] = useState<Keycloak | null>(null);
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(needsLoginCheck);

  useEffect(() => {
    if (isRun.current || !isLoading) return;
    isRun.current = true;

    const checkLogin = async () => {
      const keycloakInstance = createKeycloak();

      keycloakInstance.onTokenExpired = async () => {
        try {
          await keycloakInstance.updateToken();
        } catch (error) {
          // The next request tells the user that the login has expired
          console.warn('Refreshing the login failed:', error);
        }
      };

      let isAuthenticated = false;
      try {
        isAuthenticated = await keycloakInstance.init({ onLoad: 'check-sso' });
        setLoginHint(isAuthenticated);
      } catch (error) {
        console.error('Keycloak initialization failed:', error);
      }

      setKeycloak(keycloakInstance);
      setAuthenticated(isAuthenticated);
      setIsLoading(false);
    };

    checkLogin();
  }, [isLoading]);

  return (
    <authContext.Provider value={{ keycloak, authenticated, isLoading, login }}>
      {children}
    </authContext.Provider>
  );
}
