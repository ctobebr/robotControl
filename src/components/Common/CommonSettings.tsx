import {
  ActionIcon,
  Box,
  Group,
  Popover,
  Stack,
  Tabs,
  Text,
  Slider,
  RangeSlider,
  Grid,
  SegmentedControl,
  ScrollArea,
  Accordion,
  useMantineTheme,
  Tooltip,
  Flex,
} from '@mantine/core';
import { useDisclosure, useFullscreen } from '@mantine/hooks';
import classes from './CommonSettings.module.css';
import useSettingStore from '../../store/setting';
import {
  CornersOut,
  DownloadSimple,
  GearFine,
  CaretRight,
  List,
  X,
  Share,
  ArrowClockwise,
  Info,
} from '@phosphor-icons/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
interface CommonProps {
  opened: boolean;
  onClose: () => void;
}

const CommonSettings = ({ opened, onClose }: CommonProps) => {
  const { t } = useTranslation();
  // const [opened, toggle] = useDisclosure(false);
  const fullscreen = useFullscreen();
  const { appearance, setAppearance } = useSettingStore((state) => state);
  const { camera, setCamera } = useSettingStore((state) => state);

  const changeHeight = (value: any) => {
    console.log(value);
  };

  useEffect(() => {
    console.log(appearance.points.height);
  }, [appearance.points.height]);

  return (
    <>
      <Box className={classes.sidebar} data-opened={opened}>
        <Box px={16} py={8}>
          <Group justify="space-between" align="flex-start">
            <Stack align="end" gap={0}>
              <Text
                variant="gradient"
                fw="bold"
                gradient={{ from: 'blue', to: 'cyan', deg: 90 }}
                size="lg"
              >
                3D Viewer
              </Text>
              <Text fz="xs" c="gray.5" fs="italic">
                v4.1.0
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
                      <Text fz="xs">{t('exportConfig')}</Text>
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
                      <Text fz="xs">{t('importConfig')}</Text>
                    </Stack>

                    <Stack
                      gap={1}
                      className={classes.dropDownItem}
                      onClick={() => {
                        useSettingStore.getState().reset();
                      }}
                    >
                      <ArrowClockwise />
                      <Text fz="xs">{t('resetConfig')}</Text>
                    </Stack>
                  </Group>
                </Popover.Dropdown>
              </Popover>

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
        <Box px={16} mt={4}>
          <Text>{t('commonSettings')}</Text>
        </Box>
        <Box
          style={{
            width: '100%',
            height: '1px',
            background: '#424242',
            margin: '6px 0',
          }}
        />

        <ScrollArea.Autosize 
          mah="calc(100vh - 220px)" 
          scrollbarSize={6}
          type="auto"
          style={{ padding: '0 16px' }}
        >
          <Accordion
            defaultValue={['appearance', 'filtration']}
            multiple
            classNames={{ chevron: classes.chevron, item: classes.item }}
            chevron={<CaretRight size={14} />}
          >
            <Accordion.Item value="appearance">
              <Accordion.Control h={30}>
                <Text fz="sm">{t('appearance')}</Text>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack gap={2}>
                  <Grid grow align="center" style={{ marginTop: '26px' }}>
                    <Grid.Col span={4}>
                      <Text fz="sm" ta="right">
                        {t('pointSize')}
                      </Text>
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <Slider
                        value={appearance.points.size}
                        min={0.1}
                        max={1}
                        step={0.1}
                        label={(value) => value.toFixed(1)}
                        onChange={(value: number) =>
                          setAppearance({
                            ...appearance,
                            points: {
                              ...appearance.points,
                              size: value,
                            },
                          })
                        }
                        style={{ marginTop: '4px' }}
                      />
                    </Grid.Col>
                  </Grid>

                  <Grid grow align="center" style={{ marginTop: '26px' }}>
                    <Grid.Col span={4}>
                      <Text fz="sm" ta="right">
                        {t('opacity')}
                      </Text>
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <Slider
                        value={appearance.points.alpha}
                        min={0.1}
                        max={1}
                        step={0.1}
                        label={(value) => value.toFixed(1)}
                        onChange={(value: number) =>
                          setAppearance({
                            ...appearance,
                            points: {
                              ...appearance.points,
                              alpha: value,
                            },
                          })
                        }
                        style={{ marginTop: '4px' }}
                      />
                    </Grid.Col>
                  </Grid>
                  <Grid grow align="center" style={{ marginTop: '26px' }}>
                    <Grid.Col span={4}>
                      <Text fz="sm" ta="right">
                        {t('axes')}
                      </Text>
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: t('open'), value: '1' },
                          { label: t('close'), value: '0' },
                        ]}
                        value={appearance.axes.visible ? '1' : '0'}
                        onChange={(value: string) =>
                          setAppearance({
                            ...appearance,
                            axes: {
                              ...appearance.axes,
                              visible: value === '1',
                            },
                          })
                        }
                      />
                    </Grid.Col>
                  </Grid>

                  <Grid grow align="center" style={{ marginTop: '26px' }}>
                    <Grid.Col span={4}>
                      <Text fz="sm" ta="right">
                        {t('footprint')}
                      </Text>
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: t('open'), value: '1' },
                          { label: t('close'), value: '0' },
                        ]}
                        value={appearance.footprint.visible ? '1' : '0'}
                        onChange={(value: string) =>
                          setAppearance({
                            ...appearance,
                            footprint: {
                              ...appearance.footprint,
                              visible: value === '1',
                            },
                          })
                        }
                      />
                    </Grid.Col>
                  </Grid>

                  <Grid grow align="center" style={{ marginTop: '26px' }}>
                    <Grid.Col span={4}>
                      <Text fz="sm" ta="right">
                        {t('fov')}
                      </Text>
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <Slider
                        value={camera.fov}
                        min={40}
                        max={120}
                        step={1}
                        label={(value) => value}
                        onChange={(value: number) => {
                          setCamera({
                            ...camera,
                            fov: value,
                          });
                        }}
                        style={{ marginTop: '4px' }}
                      />
                    </Grid.Col>
                  </Grid>
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>

            <Accordion.Item value="filtration">
              <Accordion.Control h={30}>
                <Text fz="sm">{t('filter')}</Text>
              </Accordion.Control>
              <Accordion.Panel>
                <Grid grow align="center" style={{ marginTop: '26px' }}>
                  <Grid.Col span={4}>
                    <Text fz="sm" ta="right">
                      {t('heightClipping')}
                    </Text>
                  </Grid.Col>

                  <Grid.Col span={8}>
                    <RangeSlider
                      min={0}
                      max={100}
                      defaultValue={[0, 100]}
                      step={0.1}
                      minRange={0}
                      label={(value) => `${value} %`}
                      onChange={(value: Array<number>) => {
                        setAppearance({
                          ...appearance,
                          points: {
                            ...appearance.points,
                            height: value,
                          },
                        });
                      }}
                    />
                  </Grid.Col>
                </Grid>
                <Grid grow align="center" style={{ marginTop: '26px' }}>
                  <Grid.Col span={4}>
                    <Text fz="sm" ta="right">
                      {t('invertClipping')}
                    </Text>
                  </Grid.Col>

                  <Grid.Col span={8}>
                    <SegmentedControl
                      fullWidth
                      size="xs"
                      data={[
                        { label: t('open'), value: '1' },
                        { label: t('close'), value: '0' },
                      ]}
                      value={appearance.points.reverse ? '1' : '0'}
                      onChange={(value: string) =>
                        setAppearance({
                          ...appearance,
                          points: {
                            ...appearance.points,
                            reverse: value === '1',
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>

                <Grid grow align="center" style={{ marginTop: '26px' }}>
                  <Grid.Col span={4}>
                      <Flex align="center" gap="xs">
                        <Text fz="sm">{t('collectionMode')}</Text>
                        <Tooltip
                          label={t('collectionModeTooltip')}
                          fz="xs"
                          bg="dark"
                          styles={{
                            tooltip: {
                              color: 'white',
                            },
                          }}
                        >
                          <Info size={12} />
                        </Tooltip>
                      </Flex>
                  </Grid.Col>

                  <Grid.Col span={8}>
                    <SegmentedControl
                      fullWidth
                      size="xs"
                      data={[
                        { label: t('desktopMode'), value: 'demo' },
                        { label: t('handheldMode'), value: 'work' },
                      ]}
                      disabled={camera.isFirstPerson}
                      value={appearance.collectionMode}
                      onChange={(value: string) =>
                        setAppearance({
                          ...appearance,
                          collectionMode: value as 'demo' | 'work',
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>
        </ScrollArea.Autosize>

        <Box px={16} pt={26}></Box>
      </Box>
    </>
  );
};

export default CommonSettings;
