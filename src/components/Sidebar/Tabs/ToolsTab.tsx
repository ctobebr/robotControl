import {
  Accordion,
  ActionIcon,
  Box,
  Grid,
  ScrollArea,
  SegmentedControl,
  Stack,
  Text,
} from '@mantine/core';

import { CaretRight, Eye, EyeClosed } from '@phosphor-icons/react';
import useSettingStore from '../../../store/setting';
import classes from './Tab.module.css';

const ToolsTab = () => {
  const { tools, setTools } = useSettingStore();
  return (
    <>
      <Box my={6}>
        <ScrollArea.Autosize>
          <Accordion
            defaultValue={['clip', 'stats']}
            multiple
            classNames={{ chevron: classes.chevron, item: classes.item }}
            chevron={<CaretRight size={14} />}
          >
            <Accordion.Item value="clip">
              <Box display={'flex'} ta={'center'} pr={16}>
                <Accordion.Control h={30}>
                  <Text fz="sm">裁剪工具</Text>
                </Accordion.Control>
                <ActionIcon
                  color="gray.5"
                  variant="subtle"
                  onClick={() =>
                    setTools({
                      ...tools,
                      clip: {
                        ...tools.clip,
                        visible: !tools.clip.visible,
                      },
                    })
                  }
                >
                  {tools.clip.visible ? <Eye size={14} /> : <EyeClosed size={14} />}
                </ActionIcon>
              </Box>

              <Accordion.Panel>
                <Stack gap={2}>
                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        体积裁剪
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: '开启', value: 'on' },
                          { label: '关闭', value: 'off' },
                        ]}
                        value={tools.clip.enabled ? 'on' : 'off'}
                        onChange={(value) => {
                          setTools({
                            ...tools,
                            clip: {
                              ...tools.clip,
                              enabled: value === 'on',
                            },
                          });

                          if (value === 'off') {
                            setTools({
                              ...tools,
                              clip: {
                                position: [0, 0, 0],
                                rotation: [0, 0, 0],
                                scale: [1, 1, 1],
                                inside: false,
                                enabled: false,
                                visible: true,
                              },
                            });
                          }
                        }}
                      />
                    </Grid.Col>
                  </Grid>

                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        裁剪类型
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: '内部', value: 'inside' },
                          { label: '外部', value: 'outside' },
                        ]}
                        value={tools.clip.inside ? 'inside' : 'outside'}
                        onChange={(value) =>
                          setTools({
                            ...tools,
                            clip: {
                              ...tools.clip,
                              inside: value === 'inside',
                            },
                          })
                        }
                      />
                    </Grid.Col>
                  </Grid>
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>

            <Accordion.Item value="stats">
              <Accordion.Control h={30}>
                <Text fz="sm">性能监控</Text>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack>
                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        显示
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: '开启', value: 'on' },
                          { label: '关闭', value: 'off' },
                        ]}
                        value={tools.stats.enabled ? 'on' : 'off'}
                        onChange={(value) =>
                          setTools({
                            ...tools,
                            stats: {
                              ...tools.stats,
                              enabled: value === 'on',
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
    </>
  );
};

export default ToolsTab;
