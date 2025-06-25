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
  Notification,
} from '@mantine/core';
import {
  ArrowClockwise,
  ArrowUUpLeft,
  CaretDown,
  Circle,
  Play,
  Power,
  Target,
  VinylRecord,
  WifiHigh,
  Info,
  List,
  Translate,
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
import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../Sidebar/Sidebar';
import { useTranslation } from 'react-i18next';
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

interface dataListItem {
  name: string;
  size: number;
}

interface changeIpType {
  ip: string;
  type: number;
}

const Header = () => {
  const theme = useMantineTheme();
  const { t, i18n } = useTranslation();
  const { sn, usage, status, recording, recordingTime, networks, setNetworks } = useDeviceStore();
  const { socket } = useSocket();
  const [openSidebar, setOpenSidebar] = useState(false);
  const [networksValue, setNetworksValue] = useState<networksValue>({
    ip: networks.ip,
    gw: networks.gw,
    netMask: networks.netMask,
  });
  const [networksNotification, setNetworksNotification] = useState(false);
  const [networKsChange, setNetworKsChange] = useState(false);
  const [dataNamesNotification, setDataNamesNotification] = useState<boolean>(false);
  const [ipValidationNotification, setIpValidationNotification] = useState<boolean>(false);
  // console.log('network', networks);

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
    let date = dayjs().format('YYYYMMDDHHmmss');
    let dataName = date;
    modals.open({
      title: t('enterRecordedPacketName'),
      centered: true,
      children: (
        <>
          <TextInput
            label={t('dataPacketName')}
            data-autofocus
            placeholder={dataName}
            defaultValue={dataName}
            onChange={(event) => {
              const inputValue = event.currentTarget.value;
              dataName = inputValue ? `${date}_${inputValue}` : date;
            }}
          />
          {/* 显示警告 */}
          <Button
            fullWidth
            onClick={() => {
              // post recording start api
              axios
                .get(`http://${window.location.hostname}:8000/api/dataDetails`)
                .then((response) => {
                  const data = response.data.data;
                  const repetitiveName = data.every((item: dataListItem) => item.name !== dataName);

                  if (!repetitiveName) {
                    setDataNamesNotification(true);
                  } else {
                    axios.post(
                      `http://${window.location.hostname}:8000/api/devices/${import.meta.env.VITE_DEVICE_SN
                      }/record_start`,
                      {
                        name: dataName,
                      }
                    );
                    modals.closeAll();
                  }
                });
            }}
            mt="md"
          >
            {t('confirm')}
          </Button>
        </>
      ),
    });
  };

  const handleStopRecording = () => {
    axios.post(
      `http://${window.location.hostname}:8000/api/devices/${import.meta.env.VITE_DEVICE_SN
      }/record_stop`,
      {}
    );
  };

  const handleResetMapping = () => {
    modals.openConfirmModal({
      title: t('resetMapBuilding'),
      centered: true,
      labels: {
        cancel: t('cancel'),
        confirm: t('confirm'),
      },
      children: <Text fz="sm">{t('resetMapBuildingConfirm')}</Text>,
      onConfirm: () => {
        axios.post(
          `http://${window.location.hostname}:8000/api/devices/${import.meta.env.VITE_DEVICE_SN
          }/mapping_reset`,
          {}
        );

        modals.closeAll();
        // refresh page
        window.location.reload();
      },
    });
  };

  useEffect(() => {
    socket?.on('ChangeLidarIpAck', (msg) => {
      if (msg.ackCode === 1) {
        setNetworksNotification(true);
        setNetworKsChange(true);
      } else if (msg.ackCode === -1) {
        setNetworksNotification(true);
        setNetworKsChange(false);
      }
    });
  }, [socket]);

  useEffect(() => {
    if (networksNotification) {
      const timer = setTimeout(() => {
        setNetworksNotification(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [networksNotification]);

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

    setNetworksValue((networksValue) => {
      // console.log('networksValue',networksValue);
      return {
        ...networksValue,
        [type]: value,
      };
    });
    // console.log('getNetworksValue', value, type, networksValue);
  };

  const handleOpenNetworkModal = () => {
    modals.open({
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {t('enterNetworkInfo')}
          <Tooltip
            label={t('networkInfoTooltip')}
            fz="xs"
            bg="dark"
            styles={{
              tooltip: {
                color: 'white',
              },
            }}
          >
            <Info size={14} />
          </Tooltip>
        </div>
      ),
      size: '560px',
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
                onIpChange={(value) => getNetworksValue(value, 'ip')}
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
                setNetworksValue((prevNetworksValue) => {
                  if (!validateIpAddress(prevNetworksValue.ip)) {
                    setIpValidationNotification(true);
                    return prevNetworksValue;
                  }
                  handleChangeIpModal({ ip: prevNetworksValue.ip, type: 1 });
                  return prevNetworksValue;
                });
              }}
            >
              {t('confirm')}
            </Button>
            <Button
              onClick={() => {
                handleChangeIpModal({ ip: '192.168.1.251', type: 2 });
                // modals.closeAll();
              }}
            >
              {t('initialize')}
            </Button>
          </div>
        </>
      ),
    });
  };

  const handleChangeIpModal = (data: changeIpType) => {
    modals.open({
      title: t('modifyThisIp'),
      centered: true,
      closeButtonProps: {
        icon: <ArrowUUpLeft></ArrowUUpLeft>,
      },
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
            <div style={{ marginRight: '10px', width: '100%', textAlign: 'center' }}>
              {data.type === 1 ? t('ipWillBeChangedTo') + data.ip : t('ipWillBeResetTo') + '192.168.1.251'}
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
                const ipSegments = data.ip.split('.');
                const newGw = `${ipSegments[0]}.${ipSegments[1]}.${ipSegments[2]}.1`;
                setNetworks({ ...networks, ip: data.ip, gw: newGw });
                localStorage.setItem('networks', JSON.stringify({ ...networks, ip: data.ip, gw: newGw }));
                axios.post(
                  `http://${window.location.hostname}:8000/api/devices/${import.meta.env.VITE_DEVICE_SN
                  }/set_networks`,
                  {
                    networks: {
                      ip: data.ip,
                      gw: newGw,
                      netMask: '255.255.255.0',
                      type: data.type,
                    },
                  }
                );
                modals.closeAll();
              }}
            >
              {t('confirm')}
            </Button>
            <Button
              onClick={() => {
                modals.closeAll();
              }}
            >
              {t('cancel')}
            </Button>
          </div>
        </>
      ),
    });
  };

  const handleToggleLanguage = () => {
    const newLang = i18n.language === 'zh' ? 'en' : 'zh';
    i18n.changeLanguage(newLang);
    localStorage.setItem('lang', newLang);
  };

  const validateIpAddress = (ip: string): boolean => {
    const segments = ip.split('.');
    if (segments.length !== 4) {
      return false;
    }
    
    // 前三段：0-255，最后一段：2-254
    for (let i = 0; i < segments.length; i++) {
      const num = parseInt(segments[i], 10);
      if (isNaN(num)) {
        return false;
      }
      
      if (i < 3) {
        // 前三段：0-255
        if (num < 0 || num > 255) {
          return false;
        }
      } else {
        // 最后一段：2-254
        if (num < 2 || num > 254) {
          return false;
        }
      }
    }
    
    return true;
  };

  useEffect(() => {
    if (ipValidationNotification) {
      const timer = setTimeout(() => {
        setIpValidationNotification(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [ipValidationNotification]);

  return (
    <>
      {networksNotification && (
        <Box
          style={{
            zIndex: '9999',
            position: 'absolute',
            top: 50,
            right: 0,
          }}
        >
          {networKsChange ? (
            <Notification
              color="green"
              title={t('ipUpdateSuccess')}
              closeButtonProps={{ 'aria-label': 'Hide notification' }}
              onClose={() => {
                setNetworksNotification(false);
              }}
            >
              {t('ipUpdateSuccessMessage')}
            </Notification>
          ) : (
            <Notification
              color="red"
              title={t('ipUpdateFailed')}
              onClose={() => {
                setNetworksNotification(false);
              }}
            >
              {t('ipUpdateFailedMessage')}
            </Notification>
          )}
        </Box>
      )}

      {dataNamesNotification && (
        <Box
          style={{
            zIndex: '9999',
            position: 'absolute',
            top: 50,
            right: 0,
          }}
        >
          <Notification
            color="red"
            title={t('dataPacketNameDuplicate')}
            closeButtonProps={{ 'aria-label': 'Hide notification' }}
            onClose={() => {
              setDataNamesNotification(false);
            }}
          >
            {t('dataPacketNameDuplicateMessage')}
          </Notification>
        </Box>
      )}

      {ipValidationNotification && (
        <Box
          style={{
            zIndex: '9999',
            position: 'absolute',
            top: 50,
            right: 0,
          }}
        >
          <Notification
            color="red"
            title={t('ipValidationError')}
            closeButtonProps={{ 'aria-label': 'Hide notification' }}
            onClose={() => {
              setIpValidationNotification(false);
            }}
          >
            {t('ipValidationErrorMessage')}
          </Notification>
        </Box>
      )}

      <Box className={classes.header}>
        <Group w={180}>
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
                  <Grid.Col span={9}>
                    <Text fz="xs">{t('networkStatus')}</Text>
                  </Grid.Col>
                  <Grid.Col
                    span={3}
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
                  <Grid.Col span={9}>
                    <Text fz="xs">{t('mappingStatus')}</Text>
                  </Grid.Col>
                  <Grid.Col
                    span={3}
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
                  <Grid.Col span={9}>
                    <Text fz="xs">{t('recordingStatus')}</Text>
                  </Grid.Col>
                  <Grid.Col
                    span={3}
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

        <Group gap={6}>
          <Group gap={6}>
            <RingProgress
              size={22}
              thickness={2}
              sections={[{ value: usage.cpu, color: getColor(usage.cpu) }]}
            />
            <Text fz="sm" c="gray.5" fw="bold">
              {t('cpu')}
            </Text>

            {/* <Text fz="sm" fw="bold">
              {usage.cpu}%
            </Text> */}
          </Group>

          <Group gap={6}>
            <RingProgress
              size={22}
              thickness={2}
              sections={[{ value: usage.memory, color: getColor(usage.memory) }]}
            />
            <Text fz="sm" c="gray.5" fw="bold">
              {t('memory')}
            </Text>
            {/* <Text fz="sm" fw="bold">
              {usage.memory}%
            </Text> */}
          </Group>

          <Group gap={6}>
            <RingProgress
              size={22}
              thickness={2}
              sections={[{ value: usage.disk, color: getColor(usage.disk) }]}
            />
            <Text fz="sm" c="gray.5" fw="bold">
              {t('disk')}
            </Text>

            {/* <Text fz="sm" fw="bold">
              {usage.disk}%
            </Text> */}
          </Group>
        </Group>

        <Group w={500} justify="flex-end">
          <Box
            className={classes.toggleButton}
            style={{
              display: 'flex',
              alignItems: 'center',
            }}
            onClick={() => {
              handleToggleLanguage();
            }}
          >
            <Tooltip
              label={t('toggleLanguage')}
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
              <Translate color={theme.colors.gray[0]} size={18} />
            </Tooltip>
          </Box>

          <Box
            className={classes.toggleButton}
            style={{
              display: 'flex',
              alignItems: 'center',
            }}
            onClick={() => {
              handleOpenNetworkModal();
            }}
          >
            <Tooltip
              label={t('networkSettings')}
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
            }}
            onClick={() => {
              setOpenSidebar(!openSidebar);
            }}
          >
            <Tooltip
              label={t('moreSettings')}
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
              {recording ? `${t('stopRecording')} (${formatSecondsToMinutes(recordingTime)})` : t('startRecording')}
            </Text>
          </Button>

          <Button
            variant="light"
            color={'orange'}
            leftSection={<ArrowClockwise size={18} />}
            size="xs"
            onClick={handleResetMapping}
          >
            <Text fz="xs">{t('resetMapping')}</Text>
          </Button>
        </Group>
      </Box>

      <Sidebar opened={openSidebar} onClose={() => setOpenSidebar(false)} />
    </>
  );
};

export default Header;
