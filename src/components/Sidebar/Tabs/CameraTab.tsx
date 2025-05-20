import {
  Accordion,
  Box,
  Grid,
  Group,
  ScrollArea,
  SegmentedControl,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import NumberInput from '../../NumberInput/NumberInput';

// icons
import { CaretRight, Info } from '@phosphor-icons/react';

// styles
import useSettingStore from '../../../store/setting';
import classes from './Tab.module.css';
import { useTranslation } from 'react-i18next';

const CameraTab = () => {
  const { camera, setCamera } = useSettingStore((state) => state);
  const { t } = useTranslation();

  return (
    <>
      <Box my={6}>
        <ScrollArea.Autosize>
          <Accordion
            defaultValue={['follow', 'offset']}
            multiple
            classNames={{ chevron: classes.chevron, item: classes.item }}
            chevron={<CaretRight size={14} />}
          >
            {/* <Accordion.Item value="base">
              <Accordion.Control h={30}>
                <Text fz="sm">基础</Text>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack gap={2}>
                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        视场角
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <NumberInput
                        min={40}
                        max={120}
                        step={1}
                        value={camera.fov}
                        onChange={(v) => {
                          setCamera({
                            ...camera,
                            fov: Number(v),
                          });
                        }}
                      />
                    </Grid.Col>
                  </Grid>
                </Stack>
              </Accordion.Panel>
            </Accordion.Item> */}

            <Accordion.Item value="follow">
              <Accordion.Control h={30}>
                <Text fz="sm">{t('follow')}</Text>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack gap={2}>
                  {/* <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        视角跟随
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: '开', value: '1' },
                          { label: '关', value: '0' },
                        ]}
                        value={camera.follow ? '1' : '0'}
                        onChange={(v) => {
                          setCamera({
                            ...camera,
                            follow: v === '1',
                          });
                        }}
                      />
                    </Grid.Col>
                  </Grid> */}

                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Group justify="flex-end">
                        <Tooltip
                          label={t('followModeTooltip')}
                          fz="xs"
                          bg={'dark'}
                          styles={{
                            tooltip: {
                              color: 'white',
                            },
                          }}
                        >
                          <Info size={14} />
                        </Tooltip>
                        <Text fz="xs" ta="right">
                          {t('followMode')}
                        </Text>
                      </Group>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: t('pose'), value: 'pose' },
                          { label: t('position'), value: 'position' },
                        ]}
                        value={camera.followMode}
                        onChange={(v) => {
                          setCamera({
                            ...camera,
                            followMode: v as 'pose' | 'position',
                          });
                        }}
                      />
                    </Grid.Col>
                  </Grid>
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>
            <Accordion.Item value="offset">
              <Accordion.Control h={30}>
                <Text fz="sm">{t('change')}</Text>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack gap={2}>
                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        {t('position')} X
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <NumberInput
                        min={-10}
                        max={10}
                        step={0.1}
                        precision={1}
                        value={camera.offset[0]}
                        onChange={(v) => {
                          setCamera({
                            ...camera,
                            offset: [Number(v), camera.offset[1], camera.offset[2]],
                          });
                        }}
                      />
                    </Grid.Col>
                  </Grid>

                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        Y
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <NumberInput
                        min={-10}
                        max={10}
                        step={0.1}
                        precision={1}
                        value={camera.offset[1]}
                        onChange={(v) => {
                          setCamera({
                            ...camera,
                            offset: [camera.offset[0], Number(v), camera.offset[2]],
                          });
                        }}
                      />
                    </Grid.Col>
                  </Grid>

                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        Z
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <NumberInput
                        min={-10}
                        max={10}
                        step={0.1}
                        precision={1}
                        value={camera.offset[2]}
                        onChange={(v) => {
                          setCamera({
                            ...camera,
                            offset: [camera.offset[0], camera.offset[1], Number(v)],
                          });
                        }}
                      />
                    </Grid.Col>
                  </Grid>
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>
        </ScrollArea.Autosize>
      </Box>
    </>
  );
};

export default CameraTab;
