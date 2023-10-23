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

import 'simplebar-react/dist/simplebar.min.css';

const AppearanceTab = () => {
  const { appearance, setAppearance } = useSettingStore((state) => state);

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
              <Text fz="sm">点云</Text>
            </Accordion.Control>
            <Accordion.Panel>
              <Stack gap={2}>
                {/** 点大小 */}
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      大小
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <NumberInput
                      min={0.1}
                      max={10}
                      step={0.1}
                      value={appearance.points.size}
                      precision={2}
                      onChange={(v) =>
                        setAppearance({
                          ...appearance,
                          points: {
                            ...appearance.points,
                            size: Number(v),
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    {/** sizeAttenuation */}
                    <Text fz="xs" ta="right">
                      大小衰减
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

                {/** 点透明度 */}
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      透明度
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <NumberInput
                      min={0.1}
                      max={1}
                      step={0.1}
                      precision={1}
                      value={appearance.points.alpha}
                      onChange={(v) =>
                        setAppearance({
                          ...appearance,
                          points: {
                            ...appearance.points,
                            alpha: Number(v),
                          },
                        })
                      }
                    />
                  </Grid.Col>
                </Grid>

                {/** 点透明度 */}
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      形状
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <Select
                      variant="filled"
                      size="xs"
                      allowDeselect={false}
                      value={appearance.points.shape}
                      data={[
                        { label: '圆形', value: 'circle' },
                        { label: '矩形', value: 'square' },
                      ]}
                      onChange={(v: string|null) =>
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
                <Text fz="sm">标尺</Text>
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
                      形状
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={8}>
                    <Select
                      value={appearance.scaleplate.shape}
                      size="xs"
                      variant="filled"
                      data={[
                        { label: '网格', value: 'grid' },
                        { label: '极线', value: 'plume' },
                      ]}
                      onChange={(v: string|null) =>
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
                      大小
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
                      分划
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
                      透明度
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
                      颜色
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
                <Text fz="sm">坐标轴</Text>
              </Accordion.Control>
              <ActionIcon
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
              </ActionIcon>
            </Box>
            <Accordion.Panel>
              <Stack gap={2}>
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      大小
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
                <Text fz="sm">轨迹</Text>
              </Accordion.Control>
              <ActionIcon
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
              </ActionIcon>
            </Box>
            <Accordion.Panel>
              <Stack gap={2}>
                <Grid grow align="center">
                  <Grid.Col span={4}>
                    <Text fz="xs" ta="right">
                      大小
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
                      颜色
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
                <Text fz="sm">定位</Text>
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
                      大小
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
