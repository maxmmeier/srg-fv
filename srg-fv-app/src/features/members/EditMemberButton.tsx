import { useTranslation } from 'react-i18next';
import { Button } from '../../shared/buttons/Button';

type Props = Readonly<{
  disabled: boolean;
  handleClick: () => void;
}>;

export function EditMemberButton({ disabled, handleClick }: Props) {
  const { t } = useTranslation();

  return (
    <Button
      variant='contained'
      color='secondary'
      disabled={disabled}
      onClick={handleClick}
      sx={{ marginLeft: 1 }}>
      {t('edit')}
    </Button>
  );
}
