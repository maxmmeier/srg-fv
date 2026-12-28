import { Appointment } from '@srg-fv/srg-fv-contract/appointments';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { Button } from '../../shared/buttons/Button';
import useKeycloak from '../../shared/useKeycloak';

type Props = Readonly<{
  appointments: Appointment[];
  handleDelete: (id: number) => void;
}>;

export function AppointmentList({ appointments, handleDelete }: Props) {
  const { t } = useTranslation();
  const { authenticated } = useKeycloak();

  return (
    <Box
      component='ul'
      lang='de'
      sx={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {appointments.map(({ id, timestamp, name, location }) => (
        <Box
          component='li'
          key={id}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            paddingY: 2,
            borderBottom: 1,
            borderColor: 'divider',
          }}>
          <DateTile date={new Date(timestamp)} />

          <Box
            sx={{
              flexGrow: 1,
              minWidth: 0,
              hyphens: 'auto',
              overflowWrap: 'break-word',
            }}>
            <Typography sx={{ fontWeight: 600 }}>{name}</Typography>
            <Typography variant='body2' color='textSecondary'>
              {new Date(timestamp).toLocaleString('de-DE', {
                weekday: 'short',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Typography>
            <Typography variant='body2' color='textSecondary'>
              {location}
            </Typography>
          </Box>

          {authenticated && (
            <Button
              color='error'
              aria-label={t('deleteAppointmentTitle', { name })}
              onClick={() => handleDelete(id)}
              sx={{ flexShrink: 0 }}>
              {t('delete')}
            </Button>
          )}
        </Box>
      ))}
    </Box>
  );
}

// Only for a quick overview, the full date is always shown next to it
function DateTile({ date }: Readonly<{ date: Date }>) {
  return (
    <Box
      aria-hidden
      sx={{
        width: 64,
        flexShrink: 0,
        paddingY: 1,
        borderRadius: 2,
        textAlign: 'center',
        backgroundColor: 'primary.main',
        color: 'primary.contrastText',
      }}>
      <Box sx={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.1 }}>
        {date.toLocaleString('de-DE', { day: '2-digit' })}
      </Box>
      <Box sx={{ fontSize: '0.875rem' }}>
        {date.toLocaleString('de-DE', { month: 'short' })}
      </Box>
    </Box>
  );
}
