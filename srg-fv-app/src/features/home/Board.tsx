import { Fragment } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import boardImage from '../../assets/board-placeholder.svg';
import { boardMembers } from './boardMembers';
import { SectionHeading } from './SectionHeading';

export function Board() {
  const { t } = useTranslation();

  return (
    <>
      <SectionHeading>{t('board')}</SectionHeading>

      <Box
        component='img'
        src={boardImage}
        alt={t('boardImageAlt')}
        sx={{
          display: 'block',
          width: '100%',
          // Reserves the space, so the page does not jump when it is loaded
          aspectRatio: '3 / 2',
          objectFit: 'cover',
          borderRadius: 2,
          marginTop: 2,
        }}
      />

      <Typography color='textSecondary' sx={{ marginTop: 2 }}>
        {t('fromLeftToRight')}{' '}
        {boardMembers.map(({ name, role }, index) => (
          <Fragment key={name}>
            {index > 0 && ', '}
            <Box
              component='span'
              sx={{ color: 'text.primary', fontWeight: 600 }}>
              {name}
            </Box>{' '}
            ({role})
          </Fragment>
        ))}
      </Typography>
    </>
  );
}
