import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Appointment } from '@srg-fv/srg-fv-contract/appointments';
import axios from 'axios';
import { useAuthRequest } from '../../shared/useAuthRequest';
import { ConfirmationModal } from '../../shared/ConfirmationModal';
import { AddAppointmentModal } from './AddAppointmentModal';
import { AppointmentList } from './AppointmentList';
import { SectionHeading } from './SectionHeading';
import { AddButton } from '../../shared/AddButton';
import useKeycloak from '../../shared/useKeycloak';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export function Appointments() {
  const { t } = useTranslation();
  const { authenticated } = useKeycloak();
  const { authRequest, errorMessage } = useAuthRequest();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteAppointmentId, setDeleteAppointmentId] = useState<number | null>(
    null,
  );

  const readAppointments = async () => {
    try {
      const res = await axios.get(
        import.meta.env.VITE_BACKEND_URL + 'appointment',
      );
      setAppointments(res.data as Appointment[]);
      setIsLoaded(true);
      setHasFailed(false);
    } catch (error) {
      console.error('Loading the appointments failed:', error);
      setHasFailed(true);
    }
  };

  useEffect(() => {
    readAppointments();
  }, []);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <SectionHeading>{t('appointments')}</SectionHeading>
        {authenticated && <AddButton setShow={setOpenAdd} />}
      </Box>

      <AppointmentList
        appointments={appointments}
        handleDelete={(id) => {
          setDeleteAppointmentId(id);
          setOpenDelete(true);
        }}
      />

      {hasFailed && (
        <Alert severity='error' sx={{ marginTop: 2 }}>
          {t('appointmentsFailed')}
        </Alert>
      )}

      {isLoaded && !hasFailed && appointments.length === 0 && (
        <Typography color='textSecondary' sx={{ marginTop: 2 }}>
          {t('noAppointments')}
        </Typography>
      )}

      <ConfirmationModal
        open={openDelete}
        title={t('deleteAppointmentTitle', {
          name: `${appointments.find((a) => a.id == deleteAppointmentId)?.name}`,
        })}
        message={t('deleteAppointmentMessage', {
          name: `${appointments.find((a) => a.id == deleteAppointmentId)?.name}`,
        })}
        buttonText={t('delete')}
        handleClose={() => {
          setOpenDelete(false);
        }}
        handleConfirm={() => {
          setOpenDelete(false);
          authRequest({
            method: 'delete',
            url: 'appointment/' + deleteAppointmentId,
          }).then((res) => {
            if (!res) return;

            setAppointments(
              appointments.filter((a) => a.id !== deleteAppointmentId),
            );
          });
        }}></ConfirmationModal>

      <AddAppointmentModal
        open={openAdd}
        handleClose={() => {
          setOpenAdd(false);
        }}
        handleConfirm={async (body) => {
          const res = await authRequest({
            method: 'post',
            url: 'appointment/',
            data: body,
          });
          if (!res) return false;

          setOpenAdd(false);
          readAppointments();
          return true;
        }}></AddAppointmentModal>

      {errorMessage}
    </>
  );
}
