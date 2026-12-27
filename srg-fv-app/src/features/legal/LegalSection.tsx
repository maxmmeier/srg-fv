import { PropsWithChildren } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export function LegalSection({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  return (
    <Box component='section' sx={{ marginBottom: 3 }}>
      <Typography variant='h6' component='h2'>
        {title}
      </Typography>
      <Typography component='div' sx={{ overflowWrap: 'anywhere' }}>
        {children}
      </Typography>
    </Box>
  );
}
