import {
  Accordion,
  ActionIcon,
  Box,
  ColorInput,
  Grid,
  ScrollArea,
  SegmentedControl,
  Select,
  Stack,
  Text,
} from '@mantine/core';
import NumberInput from '../../NumberInput/NumberInput';
// icons
import { CaretRight, Eye, EyeClosed } from '@phosphor-icons/react';

// styles
import useSettingStore from '../../../store/setting';
import classes from './Tab.module.css';
import { useTranslation } from 'react-i18next';
import 'simplebar-react/dist/simplebar.min.css';

const AppearanceTab = () => {
  const { appearance, setAppearance } = useSettingStore((state) => state);
  const { t } = useTranslation();
  return (
    <Box
      my={6}
      h="75vh"
      style={{
        overflow: 'hidden',
        flexGrow: 1,
      }}
    >
      <ScrollArea.Autosize mah="100%" scrollbarSize={4}>
        <Accordion
          defaultValue={['pointcloud', 'scaleplate', 'axes', 'footprint', 'location']}
          multiple
          classNames={{ chevron: classes.chevron, item: classes.item }}
          chevron={<CaretRight size={14} />}
        >
          {/** 点大小 */}
          <Accordion.Item value="pointcloud">
            <Accordion.Control h={30}>
              <Text fz="sm">{t('pointCloud')}</Text>
            </Accordion.Control>
            <Accordion.Panel>
              <Stack gap={2}>
                {/** 大小衰减 */}
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    {/** sizeAttenuation */}
                    <Text fz="xs" ta="right">
                      {t('sizeAttenuation')}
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
                      value={appearance.points.sizeAttenuation ? '1' : '0'}
                      onChange={(value: string) =>
                        setAppearance({
                          ...appearance,
                          points: {
                            ...appearance.points,
                            sizeAttenuation: value === '1',
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>

                {/** 形状 */}
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('shape')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <Select
                      variant="filled"
                      size="xs"
                      allowDeselect={false}
                      value={appearance.points.shape}
                      data={[
                        { label: t('circle'), value: 'circle' },
                        { label: t('square'), value: 'square' },
                      ]}
                      onChange={(v: string | null) =>
                        setAppearance({
                          ...appearance,
                          points: {
                            ...appearance.points,
                            shape: v === 'circle' ? 'circle' : 'square',
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="scaleplate">
            <Box display={'flex'} ta={'center'} pr={16}>
              <Accordion.Control h={30}>
                <Text fz="sm">{t('coordinateRuler')}</Text>
              </Accordion.Control>
              <ActionIcon
                color="gray.5"
                variant="subtle"
                onClick={() => {
                  setAppearance({
                    ...appearance,
                    scaleplate: {
                      ...appearance.scaleplate,
                      visible: !appearance.scaleplate.visible,
                    },
                  });
                }}
              >
                {appearance.scaleplate.visible ? <Eye size={14} /> : <EyeClosed size={14} />}
              </ActionIcon>
            </Box>
            <Accordion.Panel>
              <Stack gap={2}>
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('shape')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <Select
                      value={appearance.scaleplate.shape}
                      size="xs"
                      variant="filled"
                      data={[
                        { label: t('grid'), value: 'grid' },
                        { label: t('polar'), value: 'polar' },
                      ]}
                      onChange={(v: string | null) =>
                        setAppearance({
                          ...appearance,
                          scaleplate: {
                            ...appearance.scaleplate,
                            shape: v === 'grid' ? 'grid' : 'polar',
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>

                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('size')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <NumberInput
                      max={50}
                      min={1}
                      precision={0}
                      value={appearance.scaleplate.size}
                      onChange={(v) =>
                        setAppearance({
                          ...appearance,
                          scaleplate: {
                            ...appearance.scaleplate,
                            size: Number(v),
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>

                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('reticle')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <NumberInput
                      max={50}
                      min={1}
                      precision={0}
                      value={appearance.scaleplate.division}
                      onChange={(v) =>
                        setAppearance({
                          ...appearance,
                          scaleplate: {
                            ...appearance.scaleplate,
                            division: Number(v),
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>

                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('opacity')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <NumberInput
                      max={1}
                      min={0.1}
                      precision={1}
                      step={0.1}
                      value={appearance.scaleplate.alpha}
                      onChange={(v) =>
                        setAppearance({
                          ...appearance,
                          scaleplate: {
                            ...appearance.scaleplate,
                            alpha: Number(v),
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>

                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('color')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <ColorInput
                      variant="filled"
                      size="xs"
                      value={appearance.scaleplate.color}
                      onChange={(v: any) =>
                        setAppearance({
                          ...appearance,
                          scaleplate: {
                            ...appearance.scaleplate,
                            color: v,
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="axes">
            <Box display={'flex'} ta={'center'} pr={16}>
              <Accordion.Control h={30}>
                <Text fz="sm">{t('axes')}</Text>
              </Accordion.Control>
              {/* <ActionIcon
                color="gray.5"
                variant="subtle"
                onClick={() => {
                  setAppearance({
                    ...appearance,
                    axes: {
                      ...appearance.axes,
                      visible: !appearance.axes.visible,
                    },
                  });
                }}
              >
                {appearance.axes.visible ? <Eye size={14} /> : <EyeClosed size={14} />}
              </ActionIcon> */}
            </Box>
            <Accordion.Panel>
              <Stack gap={2}>
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('size')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <NumberInput
                      max={10}
                      min={1}
                      precision={0}
                      value={appearance.axes.size}
                      onChange={(v) =>
                        setAppearance({
                          ...appearance,
                          axes: {
                            ...appearance.axes,
                            size: Number(v),
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="footprint">
            <Box display={'flex'} ta={'center'} pr={16}>
              <Accordion.Control h={30}>
                <Text fz="sm">{t('footprint')}</Text>
              </Accordion.Control>
              {/* <ActionIcon
                color="gray.5"
                variant="subtle"
                onClick={() => {
                  setAppearance({
                    ...appearance,
                    footprint: {
                      ...appearance.footprint,
                      visible: !appearance.footprint.visible,
                    },
                  });
                }}
              >
                {appearance.footprint.visible ? <Eye size={14} /> : <EyeClosed size={14} />}
              </ActionIcon> */}
            </Box>
            <Accordion.Panel>
              <Stack gap={2}>
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('size')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <NumberInput
                      max={5}
                      min={1}
                      precision={0}
                      value={appearance.footprint.size}
                      onChange={(v) =>
                        setAppearance({
                          ...appearance,
                          footprint: {
                            ...appearance.footprint,
                            size: Number(v),
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>

                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('color')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <ColorInput
                      variant="filled"
                      size="xs"
                      value={appearance.footprint.color}
                      onChange={(v: any) => {
                        setAppearance({
                          ...appearance,
                          footprint: {
                            ...appearance.footprint,
                            color: v,
                          },
                        });
                      }}
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="location">
            <Box display={'flex'} ta={'center'} pr={16}>
              <Accordion.Control h={30}>
                <Text fz="sm">{t('positioning')}</Text>
              </Accordion.Control>
              <ActionIcon
                color="gray.5"
                variant="subtle"
                onClick={() => {
                  setAppearance({
                    ...appearance,
                    location: {
                      ...appearance.location,
                      visible: !appearance.location.visible,
                    },
                  });
                }}
              >
                {appearance.location.visible ? <Eye size={14} /> : <EyeClosed size={14} />}
              </ActionIcon>
            </Box>
            <Accordion.Panel>
              <Stack gap={2}>
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      {t('size')}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <NumberInput
                      max={10}
                      min={1}
                      step={1}
                      precision={0}
                      value={appearance.location.size}
                      onChange={(v) =>
                        setAppearance({
                          ...appearance,
                          location: {
                            ...appearance.location,
                            size: Number(v),
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </ScrollArea.Autosize>
    </Box>
  );
};

export default AppearanceTab;
