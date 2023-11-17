import { Box } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';

import Header from '../components/Header/Header';
import Sidebar from '../components/Sidebar/Sidebar';
import Toolbar from '../components/Toolbar/Toolbar';
import Viewer from '../components/Viewer/Viewer';
import { useSocket } from '../context/socket';
import useDeviceStore from '../store/device';
import axios from 'axios';
import { SelectionPlus } from '@phosphor-icons/react';

export function HomePage() {
  let tag = 0;

  const [socketConnected, setSocketConnected] = useState(false);
  const { socket } = useSocket();
  const { setStatus, setUsage, setRecording } = useDeviceStore();
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // 添加 timeoutId 的 useRef
  const timeoutId = useRef<ReturnType<typeof setTimeout>>();
  const shouldExecuteMapping = useRef(true);

  const mappingStart = async () => {
    if (shouldExecuteMapping.current) {
      try {
        const response = await axios.post(
          `http://192.168.1.100:8000/api/devices/${import.meta.env.VITE_DEVICE_SN}/mapping_start`
        );
        return response.data; // 返回响应数据
      } catch (error) {
        console.error('POST请求出错:', error);
        throw error; // 抛出错误以便上层代码处理
      }
    }
  };

  // 定义防抖函数
  type FuncType = (...args: any[]) => void;

  function debounce<T extends FuncType>(func: T, delay: number): T {
    let timeoutId: NodeJS.Timeout;

    return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
      const context = this;

      // 清除上一次的定时器
      clearTimeout(timeoutId);

      // 创建一个新的定时器
      timeoutId = setTimeout(function () {
        func.apply(context, args);
      }, delay);
    } as T;
  }

  useEffect(() => {
    if (socket) {
      const intervalId = setInterval(() => {
        if (socketConnected) {
          debounce(mappingStart, 5000)();
        }
      }, 5000);

      socket.on('BaseStatus', (msg) => {
        // console.log(msg);
        const { cpuUsage, diskUsage, memoryUsage, navigationStatus } = msg;

        // if 5s no message, set status to offline
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setStatus('offline');
          setRecording(false);
          setSocketConnected(false);
        }, 5000);

        // set usage every 5 messages
        if (tag === 5) {
          if (navigationStatus === 1) {
            clearTimeout(timeoutId.current);
            shouldExecuteMapping.current = false;
            useDeviceStore.getState().setStatus('mapping');
          } else {
            setStatus('online');
            shouldExecuteMapping.current = true;
            setSocketConnected(true);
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
        const { value } = msg;
        useDeviceStore.getState().setRecording(value === 1);
      });

      socket.on('disconnect', () => {
        setStatus('offline');
        setUsage({
          cpu: 0,
          disk: 0,
          memory: 0,
        });
      });

      return () => {
        clearInterval(intervalId);
        if (timer.current) {
          clearTimeout(timer.current);
        }
      };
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
