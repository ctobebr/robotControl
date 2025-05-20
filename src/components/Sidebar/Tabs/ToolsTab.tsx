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
import { useTranslation } from 'react-i18next';
const ToolsTab = () => {
  const { tools, setTools } = useSettingStore();
  const { t } = useTranslation();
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
                  <Text fz="sm">{t('clippingTool')}</Text>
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
                        {t('volumeClipping')}
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: t('on'), value: 'on' },
                          { label: t('off'), value: 'off' },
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
                        {t('clippingType')}
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: t('inside'), value: 'inside' },
                          { label: t('outside'), value: 'outside' },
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
                <Text fz="sm">{t('performanceMonitoring')}</Text>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack>
                  <Grid grow align="center">
                    <Grid.Col span={4}>
                      <Text fz="xs" ta="right">
                        {t('display')}
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={8}>
                      <SegmentedControl
                        fullWidth
                        size="xs"
                        data={[
                          { label: t('on'), value: 'on' },
                          { label: t('off'), value: 'off' },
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
