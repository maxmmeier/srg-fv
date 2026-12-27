import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Appointment } from '@srg-fv/srg-fv-contract/appointments';
import axios from 'axios';
import { useAuthRequest } from '../../shared/useAuthRequest';
import { ConfirmationModal } from '../../shared/ConfirmationModal';
import { AddAppointmentModal } from './AddAppointmentModal';
import { AppointmentTable } from './AppintmentTable';

export function Appointments() {
  const { t } = useTranslation();
  const { authRequest, errorMessage } = useAuthRequest();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteAppointmentId, setDeleteAppointmentId] = useState<number | null>(
    null,
  );

  const readAppointments = () => {
    axios.get(import.meta.env.VITE_BACKEND_URL + 'appointment').then((res) => {
      setAppointments(res.data as Appointment[]);
    });
  };

  useEffect(() => {
    readAppointments();
  }, []);

  return (
    <>
      <AppointmentTable
        appointments={appointments}
        setOpenAdd={setOpenAdd}
        setOpenDelete={setOpenDelete}
        setDeleteAppointmentId={setDeleteAppointmentId}
      />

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
