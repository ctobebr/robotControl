import React, { useEffect, useState } from 'react';
import { ActionIcon, Button, Group, Modal, Pagination, Stack, Table } from '@mantine/core';
import { modals } from '@mantine/modals';
import axios from 'axios';
import dayjs from 'dayjs';
import { saveAs } from 'file-saver';
import { useSocket } from '../../context/socket';
import { Download, Trash } from '@phosphor-icons/react';
import { RingProgress, Text } from '@mantine/core';
import classes from './DataListModal.module.css';
import { useTranslation } from 'react-i18next';

interface DataListModalProps {
  opened: boolean;
  onClose: () => void;
}

interface IData {
  name: string;
  createdTime: string;
  size: number;
}

const DataListModal = ({ opened, onClose }: DataListModalProps) => {
  const { t } = useTranslation();
  const { socket } = useSocket();
  const [allData, setAllData] = useState<string[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 6, total: 0 });
  const [paginationData, setPaginationData] = useState<IData[]>([]);
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});
  const [compressProgressStates, setCompressProgressStates] = useState<{ [key: string]: number }>({});
  const [downloadProgressStates, setDownloadProgressStates] = useState<{ [key: string]: number }>({});
  const [stageStates, setStageStates] = useState<{ [key: string]: 'idle' | 'compress' | 'downloading' }>({});
  const [compressSpeedStates, setCompressSpeedStates] = useState<{ [key: string]: number }>({});

  const fetchFileData = async (): Promise<IData[]> => {
    const { data } = await axios.get(`http://${window.location.hostname}:8000/api/dataDetails`);
    const files: IData[] = [];

    data.data.forEach((item: any) => {
      const name = item.name;
      const size = item.size;
      const dateTimeStr = name.slice(0, 14);
      let createdTime = '';

      if (/^\d{14}$/.test(dateTimeStr)) {
        const year = dateTimeStr.slice(0, 4);
        const month = dateTimeStr.slice(4, 6);
        const day = dateTimeStr.slice(6, 8);
        const hour = dateTimeStr.slice(8, 10);
        const minute = dateTimeStr.slice(10, 12);
        const second = dateTimeStr.slice(12, 14);
        createdTime = `${year}-${month}-${day} ${hour}:${minute}:${second}`;
      }

      files.push({ name, createdTime, size });
    });

    files.sort((a, b) => dayjs(b.createdTime).valueOf() - dayjs(a.createdTime).valueOf());
    setAllData(files.map((item) => item.name));
    return files;
  };

  useEffect(() => {
    if (opened) {
      fetchFileData().then((files) => {
        setPagination((p) => ({ ...p, total: files.length }));
        const start = (pagination.current - 1) * pagination.pageSize;
        const end = start + pagination.pageSize;
        setPaginationData(files.slice(start, end));
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.current, pagination.pageSize, opened]);

  // 删除数据确认弹窗
  const handleDeleteDataModal = (name: string) => {
    modals.open({
      title: t('confirmDeleteData'),
      centered: true,
      children: (
        <>
          <div style={{ marginBottom: 10, textAlign: 'center' }}>
            {t('dataName')}: {name}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
            <Button
              color="red"
              onClick={() => {
                deleteData(name);
                modals.closeAll();
              }}
            >
              {t('confirm')}
            </Button>
            <Button onClick={() => modals.closeAll()}>{t('cancel')}</Button>
          </div>
        </>
      ),
    });
  };

  const deleteData = (name: string) => {
    axios
      .delete(`http://${window.location.hostname}:8000/api/deleteData`, { data: { names: [name] } })
      .then((res) => {
        if (res.status === 200) {
          fetchFileData().then((files) => {
            setPagination((p) => ({ ...p, total: files.length }));
            const start = (pagination.current - 1) * pagination.pageSize;
            const end = start + pagination.pageSize;
            setPaginationData(files.slice(start, end));
          });
        } else {
          console.error('Delete failed status:', res.status);
        }
      })
      .catch((err) => console.error('Delete error:', err));
  };

  // 下载并监听压缩 + 下载进度
  const handleDownloadData = async (name: string) => {
    setLoadingStates((prev) => ({ ...prev, [name]: true }));
    setCompressProgressStates((prev) => ({ ...prev, [name]: 0 }));
    setDownloadProgressStates((prev) => ({ ...prev, [name]: 0 }));
    setStageStates((prev) => ({ ...prev, [name]: 'idle' }));
    setCompressSpeedStates((prev) => ({ ...prev, [name]: 0 }));

    // 监听压缩进度
    const compressHandler = (data: { percent: number; speed: number; speedMB: number }) => {
      setCompressProgressStates((prev) => ({ ...prev, [name]: data.percent }));
      setCompressSpeedStates((prev) => ({ ...prev, [name]: data.speedMB }));
    };

    const compressCompleteHandler = () => {
      setCompressProgressStates((prev) => ({ ...prev, [name]: 100 }));
      socket?.off(`zip-progress-${name}`, compressHandler);
      socket?.off(`zip-finish-${name}`, compressCompleteHandler);
      // 可以在这里弹提示，或者自动保存文件
    };

    socket?.on(`zip-progress-${name}`, compressHandler);
    socket?.on(`zip-finish-${name}`, compressCompleteHandler);

    // 先发起下载请求
    downloadFile(name);
  };

  const downloadFile = async (name: string) => {
    try {
      const url = `http://${window.location.hostname}:8000/api/${import.meta.env.VITE_DEVICE_SN}/data/download/${name}`;
      const res = await axios.get(url, {
        responseType: 'blob',
      });
      saveAs(res.data, `${name}.zip`);
    } catch (error) {
      console.error('Error downloading data:', error);
    } finally {
      setLoadingStates((prev) => ({ ...prev, [name]: false }));
      setCompressProgressStates((prev) => ({ ...prev, [name]: 0 }));
      setStageStates((prev) => ({ ...prev, [name]: 'idle' }));
      setCompressSpeedStates((prev) => ({ ...prev, [name]: 0 }));
    }
  };
  return (
    <Modal
      title={t('dataList')}
      size={600}
      opened={opened}
      onClose={onClose}
      withCloseButton
      centered
      className={classes.dataListModal}
      style={{ justifyContent: 'left !important' }}
    >
      <Stack align="end">
        <Table className={classes.table}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t('index')}</Table.Th>
              <Table.Th>{t('dataName')}</Table.Th>
              <Table.Th>{t('createdTime')}</Table.Th>
              <Table.Th>{t('operation')}</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {paginationData.map((item, index) => {
              const isLoading = loadingStates[item.name];
              const compress = compressProgressStates[item.name] ?? 0;
              const download = downloadProgressStates[item.name] ?? 0;
              const stage = stageStates[item.name] ?? 'idle';
              const speed = compressSpeedStates[item.name] ?? 0;
              let progress = 0;
              if (isLoading && (stage === 'compress' || stage === 'downloading')) {
                progress = compress;
              }
              return (
                <Table.Tr key={item.name}>
                  <Table.Td>{index + 1}</Table.Td>
                  <Table.Td>{item.name}</Table.Td>
                  <Table.Td>{dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss')}</Table.Td>
                  <Table.Td style={{ width: 120 }}>
                    <Group gap={8} wrap="nowrap">
                      {isLoading && (stage === 'compress' || stage === 'downloading') ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <RingProgress
                            size={32}
                            thickness={4}
                            sections={[
                              { value: progress, color: 'yellow' },
                            ]}
                          />
                          <Text size="xs" style={{
                            textAlign: 'center', marginTop: 2, fontSize: 10
                          }}>
                            {compress}%
                          </Text>
                          <Text size="xs" style={{
                            textAlign: 'center', marginTop: 1, fontSize: 8, color: '#666'
                          }}>
                            {speed > 0 ? `${speed} MB/s` : ''}
                          </Text>
                        </div>
                      ) : (
                        <ActionIcon
                          variant="light"
                          color="blue"
                          onClick={() => handleDownloadData(item.name)}
                          loading={loadingStates[item.name] || false}
                        >
                          <Download />
                        </ActionIcon>
                      )}
                      <ActionIcon
                        variant="light"
                        color="red"
                        onClick={() => handleDeleteDataModal(item.name)}
                      >
                        <Trash />
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Stack>

      <Pagination
        size="sm"
        total={Math.ceil(pagination.total / pagination.pageSize)}
        value={pagination.current}
        onChange={(page) => setPagination((p) => ({ ...p, current: page }))}
        mt={14}
      />
    </Modal>
  );
};

export default DataListModal;
