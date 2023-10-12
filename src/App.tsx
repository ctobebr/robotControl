import '@mantine/core/styles.css';
import { MantineProvider, ColorSchemeScript } from '@mantine/core';
import { Router } from './Router';
import { theme } from './theme';
import { SocketProvider } from './context/socket';
import { ModalsProvider } from '@mantine/modals';
import './App.css'

export default function App() {
  return (
    <>
      <ColorSchemeScript forceColorScheme="dark" defaultColorScheme="dark" />
      <MantineProvider theme={theme} forceColorScheme="dark" defaultColorScheme="dark">
        <ModalsProvider>
          <SocketProvider>
            <Router />
          </SocketProvider>
        </ModalsProvider>
      </MantineProvider>
    </>
  );
}
