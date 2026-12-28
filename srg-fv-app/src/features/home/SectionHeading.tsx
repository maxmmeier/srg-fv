import { PropsWithChildren } from 'react';
import Typography from '@mui/material/Typography';

export function SectionHeading({ children }: PropsWithChildren) {
  return (
    <Typography
      component='h2'
      sx={{
        display: 'flex',
        alignItems: 'center',
        // Keeps headings aligned, whether or not there is a button next to them
        minHeight: 40,
        fontSize: '1.5rem',
        fontWeight: 700,
        lineHeight: 1.3,
      }}>
      {children}
    </Typography>
  );
}
