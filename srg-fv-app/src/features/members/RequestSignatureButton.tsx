import { useTranslation } from 'react-i18next';
import { Button } from '../../shared/buttons/Button';
import { SignatureStatus } from './types';

type Props = Readonly<{
  status: SignatureStatus;
  handleClick: () => void;
}>;

export function RequestSignatureButton({ status, handleClick }: Props) {
  const { t } = useTranslation();

  if (status === 'signed') return null;

  return (
    <Button
      variant='contained'
      color='secondary'
      // Possible again once the link in the last email has expired
      disabled={status === 'requested'}
      onClick={handleClick}
      sx={{ marginRight: 1 }}>
      {t(status === 'requested' ? 'signatureRequested' : 'requestSignature')}
    </Button>
  );
}
