import { useTranslation } from 'react-i18next';
import { MembershipPdf } from '@srg-fv/srg-fv-contract/membershipPdf';
import { GetMembershipPdfOptions } from '@srg-fv/srg-fv-contract/getMembershipPdfOptions';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Button } from '../../shared/buttons/Button';

export function DownloadPdfButton({
  id,
  authRequest,
}: {
  id: number;
  authRequest: (
    config: AxiosRequestConfig,
  ) => Promise<AxiosResponse | undefined>;
}) {
  const { t } = useTranslation();

  async function downloadPdf(id: number) {
    const body = {
      id: id,
    } as GetMembershipPdfOptions;

    const res = await authRequest({
      method: 'post',
      url: 'membership/pdf',
      data: body,
    });
    if (!res) return;

    const result = res.data as MembershipPdf;
    const downloadLink = document.createElement('a');
    downloadLink.href = `data:application/pdf;base64,${result.base64}`;
    downloadLink.download = result.fileName;
    downloadLink.click();
  }

  return (
    <Button
      variant='contained'
      color='secondary'
      onClick={() => downloadPdf(id)}>
      {t('downloadPdf')}
    </Button>
  );
}
