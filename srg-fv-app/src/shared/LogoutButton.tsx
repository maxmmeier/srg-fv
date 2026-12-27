import { Button } from './buttons/Button';
import useKeycloak from './useKeycloak';
import { setLoginHint } from './loginHint';
import { useTranslation } from 'react-i18next';

export function LogoutButton() {
  const { t } = useTranslation();
  const { keycloak } = useKeycloak();

  return (
    <Button
      variant='contained'
      color='secondary'
      onClick={() => {
        setLoginHint(false);
        keycloak?.logout();
      }}>
      {t('logout')}
    </Button>
  );
}
