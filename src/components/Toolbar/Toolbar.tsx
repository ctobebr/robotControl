import { ActionIcon, Box, Popover, Stack, Text, Tooltip } from '@mantine/core';
import { useState } from 'react';
import classes from './Toolbar.module.css';

import {
  Gear,
  Database,
  NavigationArrow,
  Perspective,
  UserFocus,
  CubeFocus,
} from '@phosphor-icons/react';
import DataListModal from '../Modals/DataListModal';
import useSettingStore from '../../store/setting';
import CommonSettings from '../Common/CommonSettings';
import { useTranslation } from 'react-i18next';
const Toolbar = () => {
  const { setCamera, camera } = useSettingStore((state) => state);
  const { setAppearance, appearance } = useSettingStore((state) => state);
  const [openDataListModal, setOpenDataListModal] = useState(false);
  const [openCommonSettings, setCommonSettings] = useState(false);
  const { t } = useTranslation();
  return (
    <>
      <Box className={classes.toolbar}>
        <Stack>
          <Tooltip
            label={t('viewFollow')}
            openDelay={1000}
            fz="xs"
            position="right"
            bg={'dark'}
            styles={{
              tooltip: {
                color: 'white',
              },
            }}
          >
            <ActionIcon
              variant="filled"
              size={60}
              color={camera.follow ? 'blue' : 'gray.9'}
              onClick={() =>
                setCamera({
                  ...camera,
                  follow: !camera.follow,
                })
              }
            >
              <NavigationArrow size={30} />
            </ActionIcon>
          </Tooltip>

          <Popover
            position="right"
            styles={{
              dropdown: {
                border: 'none',
                borderRadius: 0,
              },
            }}
          >
            <Popover.Target>
              <Tooltip
                label={t('switchView')}
                openDelay={1000}
                fz="xs"
                position="right"
                bg={'dark'}
                styles={{
                  tooltip: {
                    color: 'white',
                  },
                }}
              >
                <ActionIcon variant="filled" color="gray.9" size={60}>
                  <Perspective size={30}/>
                </ActionIcon>
              </Tooltip>
            </Popover.Target>
            <Popover.Dropdown p={0}>
              <Stack gap={0}>
                <Stack
                  gap={1}
                  className={classes.dropDownItem}
                  data-actived={camera.isFirstPerson}
                  onClick={() => {
                    // 设置第一人称视角
                    setCamera({
                      ...camera,
                      isFirstPerson: true,
                    });

                    // 隐藏轨迹与定位
                    setAppearance({
                      ...appearance,
                      footprint: {
                        ...appearance.footprint,
                        visible: false,
                      },
                      location: {
                        ...appearance.location,
                        visible: false,
                      },
                    });
                  }}
                >
                  <UserFocus size={20} />
                  <Text fz="sm" fw="bold">
                    {t('firstPerson')}
                  </Text>
                </Stack>

                <Stack
                  gap={1}
                  className={classes.dropDownItem}
                  data-actived={!camera.isFirstPerson}
                  onClick={() =>
                    setCamera({
                      ...camera,
                      isFirstPerson: false,
                    })
                  }
                >
                  <CubeFocus size={20} />
                  <Text fz="sm" fw="bold">
                    {t('thirdPerson')}
                  </Text>
                </Stack>
              </Stack>
            </Popover.Dropdown>
          </Popover>

          <Tooltip
            label={t('commonSettings')}
            openDelay={1000}
            fz="xs"
            position="right"
            bg={'dark'}
            styles={{
              tooltip: {
                color: 'white',
              },
            }}
          >
            <ActionIcon
              variant="filled"
              color="gray.9"
              size={60}
              onClick={() => setCommonSettings(true)}
            >
              <Gear size={30} />
            </ActionIcon>
          </Tooltip>

          <Tooltip
            label={t('dataList')}
            openDelay={1000}
            fz="xs"
            position="right"
            bg={'dark'}
            styles={{
              tooltip: {
                color: 'white',
              },
            }}
          >
            <ActionIcon
              variant="filled"
              color="gray.9"
              size={60}
              onClick={() => setOpenDataListModal(true)}
            >
              <Database size={30} />
            </ActionIcon>
          </Tooltip>
        </Stack>
      </Box>

      <CommonSettings opened={openCommonSettings} onClose={() => setCommonSettings(false)} />

      <DataListModal opened={openDataListModal} onClose={() => setOpenDataListModal(false)} />
    </>
  );
};

export default Toolbar;
