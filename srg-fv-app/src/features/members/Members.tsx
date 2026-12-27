import { useEffect, useState } from 'react';
import { ShortMembership } from '@srg-fv/srg-fv-contract/shortMembership';
import { useTranslation } from 'react-i18next';
import { useAuthRequest } from '../../shared/useAuthRequest';
import { ConfirmationModal } from '../../shared/ConfirmationModal';
import { DownloadPdfButton } from './DownloadPdfButton';
import { DeleteButton } from '../../shared/DeleteButton';
import { Pagination } from '../../shared/Pagination';
import SearchIcon from '@mui/icons-material/Search';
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
  const [members, setMembers] = useState<ShortMembership[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [maxPage, setMaxPage] = useState(1);
  const [reloadCount, setReloadCount] = useState(0);
  const [show, setShow] = useState(false);
  const [deleteMemberId, setDeleteMemberId] = useState<number | null>(null);

  // Search once the user pauses instead of on every keystroke
  useEffect(() => {
    const timeout = setTimeout(() => setSearch(searchInput), searchDelayInMs);

    return () => clearTimeout(timeout);
  }, [searchInput]);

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

      setMembers(res.data.memberships as ShortMembership[]);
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

  return (
    <>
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
                <TableCell sx={{ textAlign: 'end' }}>
                  <DownloadPdfButton
                    id={member.id}
                    authRequest={authRequest}></DownloadPdfButton>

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

      {errorMessage}
    </>
  );
}
