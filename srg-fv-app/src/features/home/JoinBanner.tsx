import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { Button } from '../../shared/buttons/Button';
import { SectionHeading } from './SectionHeading';

export function JoinBanner() {
  const { t } = useTranslation();

  return (
    <Box
      component='section'
      sx={{
        marginTop: 6,
        padding: 3,
        borderRadius: 2,
        // Same background as the image of the board
        backgroundColor: '#eceae4',
      }}>
      <SectionHeading>{t('notAMemberYet')}</SectionHeading>

      <Typography sx={{ marginTop: 1, marginBottom: 3 }}>
        {t('joinIntro')}
      </Typography>

      <Button href='/antrag' variant='contained' size='large'>
        {t('becomeMember')}
      </Button>
    </Box>
  );
}
