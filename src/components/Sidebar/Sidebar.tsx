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

interface ToggleButtonProps {
  opened: boolean;
  onClick: () => void;
}

const ToggleButton = ({ opened, onClick }: ToggleButtonProps) => {
  const theme = useMantineTheme();
  return !opened ? (
    <Box className={classes.toggleButton} onClick={onClick}>
      <List color={theme.colors.gray[0]} size={16} />
    </Box>
  ) : null;
};

const Sidebar = () => {
  const [opened, toggle] = useDisclosure(false);
  const fullscreen = useFullscreen();

  return (
    <>
      <ToggleButton opened={opened} onClick={toggle.toggle} />
      <Box className={classes.sidebar} data-opened={opened}>
        <Box px={16} py={8}>
          <Group justify="space-between" align="flex-start">
            <Stack align="end" gap={0}>
              <Text
                variant="gradient"
                fw='bold'
                gradient={{ from: 'blue', to: 'cyan', deg: 90 }}
                size="lg"
              >
                3D Viewer
              </Text>
              <Text fz="xs" c="gray.5" fs="italic">
                v4.0.0
              </Text>
            </Stack>
            <Group justify="flex-end">
              <ActionIcon
                variant="transparent"
                size="sm"
                className={classes.actionIcon}
                onClick={fullscreen.toggle}
              >
                <CornersOut weight="bold" size={16} />
              </ActionIcon>

              <Popover
                withArrow
                transitionProps={{ duration: 500 }}
                radius={0}
                styles={{
                  dropdown: {
                    border: 'none',
                    boxShadow: '3px 3px 10px rgba(0, 0, 0, 0.1)',
                  },
                }}
              >
                <Popover.Target>
                  <ActionIcon variant="transparent" size="sm" className={classes.actionIcon}>
                    <GearFine weight="bold" size={16} />
                  </ActionIcon>
                </Popover.Target>
                <Popover.Dropdown p={0}>
                  <Group gap={0}>
                    <Stack
                      gap={1}
                      className={classes.dropDownItem}
                      onClick={() => {
                        const state = useSettingStore.getState();
                        const json = JSON.stringify(state, null, 2);
                        const blob = new Blob([json], { type: 'application/json' });
                        const href = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = href;
                        link.download = 'config.json';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                    >
                      <Share />
                      <Text fz="xs">导出配置</Text>
                    </Stack>

                    <Stack
                      gap={1}
                      className={classes.dropDownItem}
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = '.json';
                        input.onchange = (e) => {
                          const file = (e.target as HTMLInputElement).files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                              const text = e.target?.result as string;
                              const state = JSON.parse(text);
                              useSettingStore.setState(state);
                            };
                            reader.readAsText(file);
                          }
                        };
                        input.click();
                      }}
                    >
                      <DownloadSimple />
                      <Text fz="xs">导入配置</Text>
                    </Stack>

                    <Stack
                      gap={1}
                      className={classes.dropDownItem}
                      onClick={() => {
                        useSettingStore.getState().reset();
                      }}
                    >
                      <ArrowClockwise />
                      <Text fz="xs">重置配置</Text>
                    </Stack>
                  </Group>
                </Popover.Dropdown>
              </Popover>

              <ActionIcon
                variant="transparent"
                size="sm"
                className={classes.actionIcon}
                onClick={toggle.close}
              >
                <X weight="bold" size={16} />
              </ActionIcon>
            </Group>
          </Group>
        </Box>
        <Tabs color="gray.1" defaultValue="appearance" mt={20}>
          <Tabs.List px={16}>
            <Tabs.Tab value="appearance" px={6} mx={4}>
              外观
            </Tabs.Tab>
            <Tabs.Tab value="scene" px={6} mx={4}>
              视角
            </Tabs.Tab>
            <Tabs.Tab value="advanced" px={6} mx={4}>
              工具
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="appearance">
            <AppearanceTab />
          </Tabs.Panel>

          <Tabs.Panel value="scene">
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
