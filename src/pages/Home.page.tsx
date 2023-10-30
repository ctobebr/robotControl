import { Box } from '@mantine/core';
import { useEffect, useRef } from 'react';

import Header from '../components/Header/Header';
import Sidebar from '../components/Sidebar/Sidebar';
import Toolbar from '../components/Toolbar/Toolbar';
import Viewer from '../components/Viewer/Viewer';
import { useSocket } from '../context/socket';
import useDeviceStore from '../store/device';
import axios from 'axios';

export function HomePage() {
  let tag = 0;

  const { socket } = useSocket();
  const { setStatus, setUsage, setRecording } = useDeviceStore();
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const mappingStart = async () => {
    const res = await axios.post(
      `http://${window.location.hostname}:8000/api/devices/${import.meta.env.VITE_DEVICE_SN}/mapping_start`
    );
  };

  useEffect(() => {
    if (socket) {
      socket.on('BaseStatus', (msg) => {
        // console.log(msg);
        const { cpuUsage, diskUsage, memoryUsage, navigationStatus } = msg;

        // if 5s no message, set status to offline
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setStatus('offline');
          setRecording(false);
        }, 5000);

        // set usage every 5 messages
        if (tag === 5) {
          if (navigationStatus === 1) {
            useDeviceStore.getState().setStatus('mapping');
          } else {
            setStatus('online');
            // post mapping start api
            mappingStart();
          }
          setUsage({
            cpu: cpuUsage,
            disk: diskUsage,
            memory: memoryUsage,
          });
          tag = 0;
        }
        tag++;
      });

      socket.on('RecordStatus', (msg) => {
        const {value} = msg;
        useDeviceStore.getState().setRecording(value === 1);
      })

      socket.on('disconnect', () => {
        setStatus('offline');
        setUsage({
          cpu: 0,
          disk: 0,
          memory: 0,
        });
      });
    }
  }, [socket]);

  return (
    <>
      <Box w="100vw" h="100vh">
        <Toolbar />
        <Header />
        <Viewer />
        <Sidebar />
      </Box>
    </>
  );
}
