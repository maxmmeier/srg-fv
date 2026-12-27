import { ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import useKeycloak from './useKeycloak';

const minValidityInSeconds = 30;

type AuthRequest = {
  // Resolves to undefined if the request failed, the user is told why
  authRequest: (
    config: AxiosRequestConfig,
  ) => Promise<AxiosResponse | undefined>;
  errorMessage: ReactNode;
};

// Sends requests with a valid access token, refreshing it first if necessary
export function useAuthRequest(): AuthRequest {
  const { t } = useTranslation();
  const { keycloak } = useKeycloak();
  const [error, setError] = useState<string | null>(null);

  async function authRequest(config: AxiosRequestConfig) {
    setError(null);

    try {
      await keycloak?.updateToken(minValidityInSeconds);

      return await axios({
        ...config,
        baseURL: import.meta.env.VITE_BACKEND_URL,
        headers: { authorization: `Bearer ${keycloak?.token}` },
      });
    } catch (error) {
      const status = axios.isAxiosError(error) ? error.response?.status : null;
      const isLoggedOut =
        !keycloak?.authenticated || status === 401 || status === 403;

      setError(isLoggedOut ? 'sessionExpired' : 'requestFailed');
      return undefined;
    }
  }

  const errorMessage = (
    <Snackbar
      open={error !== null}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
      <Alert severity='error' onClose={() => setError(null)}>
        {error && t(error)}
      </Alert>
    </Snackbar>
  );

  return { authRequest, errorMessage };
}
