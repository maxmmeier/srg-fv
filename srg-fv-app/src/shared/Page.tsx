import { PropsWithChildren } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';

interface PageProps {
  // Left out by pages which render their own heading
  header?: string;
}

export function Page({ header, children }: PropsWithChildren<PageProps>) {
  return (
    <>
      <CssBaseline />
      <Box>
        <Navbar />

        <Box
          component='main'
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            width: '100%',
          }}>
          <Toolbar />

          {header && (
            <Container
              sx={{
                marginBottom: 3,
                marginTop: 2,
              }}>
              <h1>{header}</h1>
            </Container>
          )}

          <Container
            sx={{
              flexGrow: 1,
              overflow: 'auto',
            }}>
            {children}
          </Container>

          <Container
            sx={{
              marginTop: 3,
            }}>
            <Footer />
          </Container>
        </Box>
      </Box>
    </>
  );
}
