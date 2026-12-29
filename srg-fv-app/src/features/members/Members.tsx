import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthRequest } from '../../shared/useAuthRequest';
import { ConfirmationModal } from '../../shared/ConfirmationModal';
import { DownloadPdfButton } from './DownloadPdfButton';
import { EditMemberButton } from './EditMemberButton';
import { MemberModal } from './MemberModal';
import { RequestSignatureButton } from './RequestSignatureButton';
import { Member, SignatureStatus } from './types';
import { MembershipData } from '../apply/membershipSchema';
import { AddButton } from '../../shared/AddButton';
import { DeleteButton } from '../../shared/DeleteButton';
import { Pagination } from '../../shared/Pagination';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';
import TextField from '@mui/material/TextField';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import Typography from '@mui/material/Typography';

const searchDelayInMs = 300;

export function Members() {
  const { t } = useTranslation();
  const { authRequest, errorMessage } = useAuthRequest();
  const [members, setMembers] = useState<Member[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [maxPage, setMaxPage] = useState(1);
  const [reloadCount, setReloadCount] = useState(0);
  const [show, setShow] = useState(false);
  const [deleteMemberId, setDeleteMemberId] = useState<number | null>(null);
  const [editMember, setEditMember] = useState<{
    id: number;
    data: MembershipData;
    signatureStatus: SignatureStatus;
    hasSignedMeanwhile?: boolean;
  } | null>(null);

  const [signatureMember, setSignatureMember] = useState<Member | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [isLoadingMember, setIsLoadingMember] = useState(false);

  // Search once the user pauses instead of on every keystroke
  useEffect(() => {
    if (searchInput === search) return;

    const timeout = setTimeout(() => {
      setSearch(searchInput);
      // The old page number means nothing in the new results
      setCurrentPage(1);
    }, searchDelayInMs);

    return () => clearTimeout(timeout);
  }, [searchInput, search]);

  useEffect(() => {
    let isOutdated = false;

    authRequest({
      url: 'membership',
      params: {
        page: currentPage > 0 ? currentPage : 1,
        search: encodeURI(search),
      },
    }).then((res) => {
      if (!res || isOutdated) return;

      setMembers(res.data.memberships as Member[]);
      setMaxPage(res.data.maxPage);
      setCurrentPage(
        res.data.currentPage > res.data.maxPage
          ? res.data.maxPage
          : res.data.currentPage,
      );
    });

    return () => {
      isOutdated = true;
    };
  }, [currentPage, search, reloadCount]);

  async function openEditModal({ id }: Member) {
    setIsLoadingMember(true);
    const res = await authRequest({ url: `membership/${id}` });
    setIsLoadingMember(false);

    if (!res) return;

    // The status in the list may be outdated
    const { signatureStatus, ...data } = res.data as MembershipData & {
      signatureStatus: SignatureStatus;
    };
    setEditMember({ id, data, signatureStatus });
  }

  return (
    <>
      <Box sx={{ textAlign: 'end', marginBottom: 2 }}>
        <AddButton setShow={setOpenAdd} />
      </Box>

      <TableContainer sx={{ marginBottom: 2 }}>
        <Table size='small'>
          <TableHead>
            <TableRow>
              <TableCell>
                <Typography variant='h6'>{t('firstName')}</Typography>
              </TableCell>
              <TableCell>
                <Typography variant='h6'>{t('lastName')}</Typography>
              </TableCell>
              <TableCell sx={{ width: '40%' }}>
                <TextField
                  label={
                    <>
                      <SearchIcon /> {t('search')}
                    </>
                  }
                  variant='standard'
                  value={searchInput}
                  size='small'
                  onChange={(e) => setSearchInput(e.target.value)}
                  sx={{ width: '100%' }}
                />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {members.map((member) => (
              <TableRow key={member.id}>
                <TableCell>{member.firstName}</TableCell>
                <TableCell>{member.lastName}</TableCell>
                <TableCell
                  sx={{ textAlign: 'end', whiteSpace: { md: 'nowrap' } }}>
                  <RequestSignatureButton
                    status={member.signatureStatus}
                    handleClick={() =>
                      setSignatureMember(member)
                    }></RequestSignatureButton>

                  <DownloadPdfButton
                    id={member.id}
                    authRequest={authRequest}></DownloadPdfButton>

                  <EditMemberButton
                    // Only one member at a time can be loaded for editing
                    disabled={isLoadingMember}
                    handleClick={() =>
                      openEditModal(member)
                    }></EditMemberButton>

                  <DeleteButton
                    id={member.id}
                    setDeleteId={setDeleteMemberId}
                    setShow={setShow}></DeleteButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Pagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        maxPage={maxPage}></Pagination>

      <ConfirmationModal
        open={show}
        title={t('deleteMemberTitle', {
          name: `${members.find((m) => m.id == deleteMemberId)?.lastName}, ${members.find((m) => m.id == deleteMemberId)?.firstName}`,
        })}
        message={t('deleteMemberMessage', {
          name: `${members.find((m) => m.id == deleteMemberId)?.lastName}, ${members.find((m) => m.id == deleteMemberId)?.firstName}`,
        })}
        buttonText={t('delete')}
        handleClose={() => {
          setShow(false);
        }}
        handleConfirm={() => {
          setShow(false);
          authRequest({
            method: 'delete',
            url: 'membership/' + deleteMemberId,
          }).then((res) => {
            // The following members move up, so the whole page has to be reloaded
            if (res) setReloadCount((count) => count + 1);
          });
        }}></ConfirmationModal>

      {signatureMember && (
        <ConfirmationModal
          open
          title={t('requestSignatureTitle')}
          message={t('requestSignatureMessage', {
            name: `${signatureMember.lastName}, ${signatureMember.firstName}`,
          })}
          buttonText={t('send')}
          handleClose={() => setSignatureMember(null)}
          handleConfirm={async () => {
            setSignatureMember(null);
            const res = await authRequest({
              method: 'post',
              url: `membership/${signatureMember.id}/signature-request`,
            });
            if (res) setReloadCount((count) => count + 1);
          }}></ConfirmationModal>
      )}

      {openAdd && (
        <MemberModal
          title={t('addMember')}
          handleClose={() => setOpenAdd(false)}
          handleConfirm={async (data) => {
            const res = await authRequest({
              method: 'post',
              url: 'membership',
              data,
            });
            if (!res) return;

            setOpenAdd(false);
            setReloadCount((count) => count + 1);
          }}></MemberModal>
      )}

      {editMember && (
        <MemberModal
          key={editMember.id}
          title={t('editMemberTitle', {
            name: `${editMember.data.lastName}, ${editMember.data.firstName}`,
          })}
          member={editMember.data}
          signatureStatus={editMember.signatureStatus}
          hasSignedMeanwhile={editMember.hasSignedMeanwhile}
          handleClose={() => setEditMember(null)}
          handleConfirm={async (data, mayDeleteSignatures) => {
            const res = await authRequest({
              method: 'put',
              url: `membership/${editMember.id}`,
              data: { ...data, mayDeleteSignatures },
              validateStatus: (status) => status === 204 || status === 409,
            });
            if (!res) return;

            // Nothing was saved. Keeps the modal open and shows the warning,
            // saving again then deletes the signatures.
            if (res.status === 409) {
              setEditMember({
                ...editMember,
                signatureStatus: 'signed',
                hasSignedMeanwhile: true,
              });
              return;
            }

            setEditMember(null);
            // A new name can move the member to another position
            setReloadCount((count) => count + 1);
          }}></MemberModal>
      )}

      {errorMessage}
    </>
  );
}
