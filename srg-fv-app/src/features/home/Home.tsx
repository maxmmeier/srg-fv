import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { Board } from './Board';
import { Appointments } from './Appointments';
import { JoinBanner } from './JoinBanner';
import logo from '../../assets/full_logo.png';

export function Home() {
  const { t } = useTranslation();

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 3,
          paddingTop: { xs: 3, md: 5 },
          paddingBottom: { xs: 4, md: 6 },
        }}>
        <Typography
          component='h1'
          sx={{
            fontSize: 'clamp(1.75rem, 5vw, 3.5rem)',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
            textWrap: 'balance',
          }}>
          {t('supportAssociationSrgStuttgart')}
        </Typography>

        {/* Only repeats the heading, so it is hidden from screen readers */}
        <Box
          component='img'
          src={logo}
          alt=''
          sx={{
            height: { xs: 72, sm: 112, md: 150 },
            // Cuts off the transparent margins at the sides of the logo
            aspectRatio: '1.1',
            objectFit: 'cover',
            flexShrink: 0,
          }}
        />
      </Box>

      <Grid container columnSpacing={{ xs: 0, md: 6 }} rowSpacing={6}>
        <Grid component='section' size={{ xs: 12, md: 7 }}>
          <Board />
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <section>
            <Appointments />
          </section>

          <JoinBanner />
        </Grid>
      </Grid>
    </>
  );
}
