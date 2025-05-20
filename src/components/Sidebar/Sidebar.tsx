import { ActionIcon, Box, Group, Popover, Stack, Tabs, Text, useMantineTheme } from '@mantine/core';
import { useDisclosure, useFullscreen } from '@mantine/hooks';
import classes from './Sidebar.module.css';

// icons
import {
  CornersOut,
  DownloadSimple,
  GearFine,
  List,
  X,
  Share,
  ArrowClockwise,
} from '@phosphor-icons/react';
import AppearanceTab from './Tabs/AppearanceTab';
import CameraTab from './Tabs/CameraTab';
import ToolsTab from './Tabs/ToolsTab';
import useSettingStore from '../../store/setting';
import { useTranslation } from 'react-i18next';
// interface ToggleButtonProps {
//   opened: boolean;
//   onClick: () => void;
// }

// const ToggleButton = ({ opened, onClick }: ToggleButtonProps) => {
//   const theme = useMantineTheme();
//   return !opened ? (
//     <Box className={classes.toggleButton} onClick={onClick}>
//       <List color={theme.colors.gray[0]} size={16} />
//     </Box>
//   ) : null;
// };

interface SidebarProps {
  opened: boolean;
  onClose: () => void;
}

const Sidebar = ({ opened, onClose }: SidebarProps) => {
  // const [opened, toggle] = useDisclosure(false);
  const fullscreen = useFullscreen();
  const { t } = useTranslation();
  return (
    <>
      {/* <ToggleButton opened={opened} onClick={toggle.toggle} /> */}
      <Box className={classes.sidebar} data-opened={opened}>
        <Box px={16} py={8}>
          <Group justify="space-between" align="flex-start">
            <Stack align="end" gap={0}>
              <Text
                variant="gradient"
                fw="bold"
                gradient={{ from: 'white', to: 'cyan', deg: 90 }}
                size="lg"
              >
                {t('moreSettings')}
              </Text>
            </Stack>
            <Group justify="flex-end">
              <ActionIcon
                variant="transparent"
                size="sm"
                className={classes.actionIcon}
                onClick={onClose}
              >
                <X weight="bold" size={16} />
              </ActionIcon>
            </Group>
          </Group>
        </Box>
        <Tabs color="gray.1" defaultValue="appearance" mt={10}>
          <Tabs.List px={16}>
            <Tabs.Tab value="appearance" px={6} mx={4}>
              {t('appearance')}
            </Tabs.Tab>
            <Tabs.Tab value="perspective" px={6} mx={4}>
              {t('perspective')}
            </Tabs.Tab>
            <Tabs.Tab value="advanced" px={6} mx={4}>
              {t('tools')}
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="appearance">
            <AppearanceTab />
          </Tabs.Panel>

          <Tabs.Panel value="perspective">
            <CameraTab />
          </Tabs.Panel>

          <Tabs.Panel value="advanced">
            <ToolsTab />
          </Tabs.Panel>
        </Tabs>
      </Box>
    </>
  );
};

export default Sidebar;
