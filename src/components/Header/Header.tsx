import {
  TextInput,
  Badge,
  Button,
  Box,
  Grid,
  Group,
  Popover,
  RingProgress,
  Stack,
  Text,
  Tooltip,
  ActionIcon,
  useMantineTheme,
  Center,
  PinInput,
} from '@mantine/core';
import {
  ArrowClockwise,
  CaretDown,
  Circle,
  Play,
  Power,
  Target,
  VinylRecord,
  WifiHigh,
  List,
  ShareNetwork,
} from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import classes from './Header.module.css';
import dayjs from 'dayjs';
import { useSocket } from '../../context/socket';
import useDeviceStore from '../../store/device';
import { modals } from '@mantine/modals';
import axios from 'axios';
import duration from 'dayjs/plugin/duration';
import { useMemo, useState } from 'react';
import Sidebar from '../Sidebar/Sidebar';

import IpInput from '../Input/IpInput';

dayjs.extend(duration); // 扩展dayjs以使用持续时间插件

function formatSecondsToMinutes(seconds: number) {
  const formattedDuration = dayjs.duration(seconds, 'seconds');
  const minutes = formattedDuration.minutes();
  const remainingSeconds = formattedDuration.seconds();
  return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
}

// const DeviceIcon = ({ color }: { color: string }) => {
//   return (
//     <Box className={classes.iconWrapper}>
//       <svg
//         width="16px"
//         height="16px"
//         viewBox="0 0 100 115"
//         version="1.1"
//         xmlns="http://www.w3.org/2000/svg"
//       >
//         <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
//           <g fill={color}>
//             <circle cx="7.5" cy="32.5" r="7.5"></circle>
//             <circle cx="49.5" cy="7.5" r="7.5"></circle>
//             <circle cx="49.5" cy="57.5" r="7.5"></circle>
//             <circle cx="50.5" cy="107.5" r="7.5"></circle>
//             <circle cx="92.5" cy="32.5" r="7.5"></circle>
//             <circle cx="92.5" cy="80.5" r="7.5"></circle>
//             <circle cx="7.5" cy="80.5" r="7.5"></circle>
//             <circle cx="7.5" cy="56.5" r="6.5"></circle>
//             <circle cx="28.5" cy="18.5" r="6.5"></circle>
//             <circle cx="28.5" cy="43.5" r="6.5"></circle>
//             <circle cx="70.5" cy="94.5" r="6.5"></circle>
//             <circle cx="70.5" cy="43.5" r="6.5"></circle>
//             <circle cx="70.5" cy="18.5" r="6.5"></circle>
//             <circle cx="50.5" cy="84.5" r="6.5"></circle>
//             <circle cx="28.5" cy="94.5" r="6.5"></circle>
//             <circle cx="28.5" cy="68.5" r="4.5"></circle>
//             <circle cx="70.5" cy="68.5" r="4.5"></circle>
//             <circle cx="49.5" cy="32.5" r="4.5"></circle>
//             <circle cx="92.5" cy="56.5" r="6.5"></circle>
//           </g>
//         </g>
//       </svg>
//     </Box>
//   );
// };

interface networksValue {
  ip: string;
  gw: string;
  netMask: string;
}

const Header = () => {
  const theme = useMantineTheme();

  const { sn, usage, status, recording, recordingTime, networks, setNetworks } = useDeviceStore();
  const { socket } = useSocket();
  const [openSidebar, setOpenSidebar] = useState(false);
  const [networksValue, setNetworksValue] = useState<networksValue>({
    ip: networks.ip,
    gw: networks.gw,
    netMask: networks.netMask,
  });

  console.log('network', networks);

  const getColor = (value: number) => {
    if (value < 50) {
      return theme.colors.green[5];
    } else if (value < 75) {
      return theme.colors.yellow[5];
    } else {
      return theme.colors.red[5];
    }
  };

  const animate = {
    start: {
      rotate: 360,
    },
    stop: {
      rotate: 0,
    },
  };

  const handleOpenRecordingModal = () => {
    let dataName = dayjs().format('YYYYMMDDHHmmss');

    modals.open({
      title: '请输入录制的数据包名称',
      centered: true,
      children: (
        <>
          <TextInput
            label="数据包名称"
            data-autofocus
            placeholder={dataName}
            defaultValue={dataName}
            onChange={(event) => {
              dataName = event.currentTarget.value;
            }}
          />
          <Button
            fullWidth
            onClick={() => {
              modals.closeAll();
              // post recording start api
              axios.post(
                `http://${window.location.hostname}:8000/api/devices/${
                  import.meta.env.VITE_DEVICE_SN
                }/record_start`,
                {
                  name: dataName,
                }
              );
            }}
            mt="md"
          >
            确认
          </Button>
        </>
      ),
    });
  };

  const handleStopRecording = () => {
    axios.post(
      `http://${window.location.hostname}:8000/api/devices/${
        import.meta.env.VITE_DEVICE_SN
      }/record_stop`,
      {}
    );
  };

  const handleResetMapping = () => {
    modals.openConfirmModal({
      title: '重置建图',
      centered: true,
      labels: {
        cancel: '取消',
        confirm: '确认',
      },
      children: <Text fz="sm">重置建图会清除当前渲染并重新初始化建图程序，是否确认重置建图？</Text>,
      onConfirm: () => {
        axios.post(
          `http://${window.location.hostname}:8000/api/devices/${
            import.meta.env.VITE_DEVICE_SN
          }/mapping_reset`,
          {}
        );

        modals.closeAll();
        // refresh page
        window.location.reload();
      },
    });
  };

  const netColor = useMemo(() => {
    if (status !== 'offline') {
      return theme.colors.green[5];
    }
    return theme.colors.gray[6];
  }, [status]);

  const getNetworksValue = (value: string, type: string) => {
    // setNetworks({
    //   ...networks,
    //   [type]: value,
    // });
    setNetworksValue({
      ...networksValue,
      [type]: value,
    });
  };

  const handleOpenNetworkModal = () => {
    modals.open({
      title: '请输入想要修改的网络信息',
      centered: true,
      children: (
        <>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-evenly',
            }}
          >
            <div style={{ marginRight: '10px', width: '30%', textAlign: 'center' }}>IP：</div>
            <div style={{ width: '70%' }}>
              <IpInput
                value={networks.ip}
                onIpChange={(ip) => getNetworksValue(ip, 'ip')}
              ></IpInput>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: '10px',
              justifyContent: 'space-evenly',
            }}
          >
            <div style={{ marginRight: '10px', width: '30%', textAlign: 'center' }}>网关：</div>
            <div style={{ width: '70%' }}>
              <IpInput
                value={networks.gw}
                onIpChange={(ip) => getNetworksValue(ip, 'gw')}
              ></IpInput>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: '10px',
              justifyContent: 'space-evenly',
            }}
          >
            <div style={{ marginRight: '10px', width: '30%', textAlign: 'center' }}>子网掩码：</div>
            <div style={{ width: '70%' }}>
              <IpInput
                value={networks.netMask}
                onIpChange={(ip) => getNetworksValue(ip, 'netMask')}
              ></IpInput>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-around',
              marginTop: '20px',
            }}
          >
            <Button
              onClick={() => {
                setNetworks(networksValue);
                axios.post(
                  `http://${window.location.hostname}:8000/api/devices/${
                    import.meta.env.VITE_DEVICE_SN
                  }/set_networks`,
                  {
                    ...networksValue,
                    type: '1',
                  }
                );
                socket?.on('ChangeLidarIpAck', (msg) => {
                  if(msg.ackCode === 1){
                         
                  }
                  socket.disconnect();
                });
              }}
            >
              确认
            </Button>
            <Button
              onClick={() => {
                axios.post(
                  `http://${window.location.hostname}:8000/api/devices/${
                    import.meta.env.VITE_DEVICE_SN
                  }/set_networks`,
                  {
                    ...networksValue,
                    type: '2',
                  }
                );
                socket?.on('ChangeLidarIpAck', (msg) => {
                  socket.disconnect();
                });
              }}
            >
              初始化
            </Button>
          </div>
        </>
      ),
    });
  };

  return (
    <>
      <Box className={classes.header}>
        <Group w={300}>
          <Popover withArrow arrowPosition="side" position="bottom-start">
            <Popover.Target>
              <Badge
                size="lg"
                variant="default"
                leftSection={
                  <Group gap={12}>
                    <WifiHigh size={18} weight="bold" color={netColor} />
                  </Group>
                }
                rightSection={
                  <Group gap={12}>
                    <motion.div
                      animate={status === 'mapping' ? { rotate: 360 } : { rotate: 0 }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <Target
                        size={18}
                        color={status === 'mapping' ? theme.colors.green[5] : theme.colors.gray[6]}
                      />
                    </motion.div>
                    <motion.div
                      initial={animate.stop}
                      animate={recording ? { rotate: 360 } : { rotate: 0 }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <VinylRecord
                        size={18}
                        color={recording ? theme.colors.green[5] : theme.colors.gray[6]}
                      />
                    </motion.div>
                    <CaretDown size={10} />
                  </Group>
                }
              ></Badge>
            </Popover.Target>
            <Popover.Dropdown w={200} className={classes.popoverDropdown}>
              <Stack gap={4}>
                <Grid align="center">
                  <Grid.Col span={6}>
                    <Text fz="xs">网络状态</Text>
                  </Grid.Col>
                  <Grid.Col
                    span={6}
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <Circle
                      size={10}
                      color={status !== 'offline' ? theme.colors.green[5] : theme.colors.gray[5]}
                      weight="fill"
                    />
                  </Grid.Col>
                </Grid>

                <Grid align="center">
                  <Grid.Col span={6}>
                    <Text fz="xs">建图状态</Text>
                  </Grid.Col>
                  <Grid.Col
                    span={6}
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <Circle
                      size={10}
                      color={status === 'mapping' ? theme.colors.green[5] : theme.colors.gray[5]}
                      weight="fill"
                    />
                  </Grid.Col>
                </Grid>

                <Grid align="center">
                  <Grid.Col span={6}>
                    <Text fz="xs">录制状态</Text>
                  </Grid.Col>
                  <Grid.Col
                    span={6}
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <Circle
                      size={10}
                      color={recording ? theme.colors.green[5] : theme.colors.gray[5]}
                      weight="fill"
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Popover.Dropdown>
          </Popover>
        </Group>

        <Group gap={36}>
          <Group gap={6}>
            <RingProgress
              size={22}
              thickness={2}
              sections={[{ value: usage.cpu, color: getColor(usage.cpu) }]}
            />
            <Text fz="sm" c="gray.5" fw="bold">
              CPU
            </Text>

            <Text fz="sm" fw="bold">
              {usage.cpu}%
            </Text>
          </Group>

          <Group gap={6}>
            <RingProgress
              size={22}
              thickness={2}
              sections={[{ value: usage.memory, color: getColor(usage.memory) }]}
            />
            <Text fz="sm" c="gray.5" fw="bold">
              内存
            </Text>
            <Text fz="sm" fw="bold">
              {usage.memory}%
            </Text>
          </Group>

          <Group gap={6}>
            <RingProgress
              size={22}
              thickness={2}
              sections={[{ value: usage.disk, color: getColor(usage.disk) }]}
            />
            <Text fz="sm" c="gray.5" fw="bold">
              硬盘
            </Text>

            <Text fz="sm" fw="bold">
              {usage.disk}%
            </Text>
          </Group>
        </Group>

        <Group w={400} justify="flex-end">
          <Box
            className={classes.toggleButton}
            style={{
              display: 'flex',
              alignItems: 'center',
              marginRight: '10px',
            }}
            onClick={() => {
              handleOpenNetworkModal();
            }}
          >
            <Tooltip
              label="网络设置"
              openDelay={1000}
              fz="xs"
              position="bottom"
              bg={'dark'}
              styles={{
                tooltip: {
                  color: 'white',
                },
              }}
            >
              <ShareNetwork color={theme.colors.gray[0]} size={18} />
            </Tooltip>
          </Box>

          <Box
            className={classes.toggleButton}
            style={{
              display: 'flex',
              alignItems: 'center',
              marginRight: '16px',
            }}
            onClick={() => {
              setOpenSidebar(!openSidebar);
            }}
          >
            <Tooltip
              label="更多设置"
              openDelay={1000}
              fz="xs"
              position="bottom"
              bg={'dark'}
              styles={{
                tooltip: {
                  color: 'white',
                },
              }}
            >
              <List color={theme.colors.gray[0]} size={20} />
            </Tooltip>
          </Box>
          <Button
            variant="light"
            color={recording ? 'green' : 'blue'}
            leftSection={recording ? <Power size={18} /> : <Play size={18} />}
            size="xs"
            onClick={recording ? handleStopRecording : handleOpenRecordingModal}
          >
            <Text fz="xs">
              {recording ? `停止录制(${formatSecondsToMinutes(recordingTime)})` : '开始录制'}
            </Text>
          </Button>

          <Button
            variant="light"
            color={'orange'}
            leftSection={<ArrowClockwise size={18} />}
            size="xs"
            onClick={handleResetMapping}
          >
            <Text fz="xs">重置建图</Text>
          </Button>
        </Group>
      </Box>

      <Sidebar opened={openSidebar} onClose={() => setOpenSidebar(false)} />
    </>
  );
};

export default Header;
