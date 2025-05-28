import { ActionIcon, Button, Group, Modal, Pagination, Stack, Table } from '@mantine/core';
import { modals } from '@mantine/modals';
import axios from 'axios';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import JSZip from 'jszip';

import { Download, Trash } from '@phosphor-icons/react';
import { saveAs } from 'file-saver';
import classes from './DataListModal.module.css';
import './DataListModal.module.css';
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

const formatSize = (size: number) => {
  if (size < 1024) {
    return `${size}B`;
  } else if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(2)}KB`;
  } else if (size < 1024 * 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(2)}MB`;
  } else {
    return `${(size / (1024 * 1024 * 1024)).toFixed(2)}GB`;
  }
};

const DataListModal = ({ opened, onClose }: DataListModalProps) => {
  const { t } = useTranslation();
  const [allData, setAllData] = useState<string[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 6,
    total: 0,
  });
  const [paginationData, setPaginationData] = useState<IData[]>([]);
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});

  const fetchFileData = async (): Promise<IData[]> => {
    const { data } = await axios.get(`http://${window.location.hostname}:8000/api/dataDetails`);

    const files: IData[] = [];

    data.data.forEach((item: any) => {
      const name = item.name
      const size = item.size

      // 取前14位作为日期和时间：YYYYMMDDHHMMSS
      const dateTimeStr = name.slice(0, 14);
      let createdTime = '';

      // 简单校验：是否是14位数字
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

    setAllData(files.map((item) => item.name));
    // sort by createdTime
    files.sort((a, b) => {
      return dayjs(b.createdTime).valueOf() - dayjs(a.createdTime).valueOf();
    });
    return files;
  };

  const handleDownloadData = async (name: string) => {
    setLoadingStates((prev) => ({ ...prev, [name]: true }));
    try {
      const url = `http://${window.location.hostname}:8000/api/data/download/${name}`;
      const response = await fetch(url);
      const blob = await response.blob();
      saveAs(blob, `${name}.zip`);
    } catch (error) {
      console.error('Error downloading data:', error);
      setLoadingStates((prev) => ({ ...prev, [name]: false }));
    } finally {
      setLoadingStates((prev) => ({ ...prev, [name]: false }));
    }
  };

  const handleDeleteDataModal = (name: string) => {
    modals.open({
      title: t('confirmDeleteData'),
      centered: true,
      children: (
        <>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-evenly',
            }}
          >
            <div style={{ marginRight: '10px', width: '100%', textAlign: 'center' }}>
              {t('dataName')}: {name}
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-around',
              marginTop: '20px',
            }}
          >
            <Button
              onClick={() => {
                deleteData(name);
                modals.closeAll();
              }}
            >
              {t('confirm')}
            </Button>
            <Button
              onClick={() => {
                modals.closeAll();
              }}
            >
              {t('cancel')}
            </Button>
          </div>
        </>
      ),
    });
  };

  const handleDeleteData = (name: string) => {
    handleDeleteDataModal(name);
  };

  const deleteData = (name: string) => {
    try {
      axios
        .delete(`http://${window.location.hostname}:8000/api/deleteData`, { data: { names: [name] } })
        .then((res) => {
          if (res.status === 200) {
            fetchFileData().then((files) => {
              setPagination((pagination) => ({ ...pagination, total: files.length }));

              const start = (pagination.current - 1) * pagination.pageSize;
              const end = start + pagination.pageSize;
              setPaginationData(files.slice(start, end));
            });
          } else {
            // Handle other status codes if needed
            console.error('Delete request failed with status:', res.status);
          }
        })
        .catch((error) => {
          console.error('Error deleting data:', error);
        });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    if (opened) {
      fetchFileData().then((files) => {
        setPagination((pagination) => ({ ...pagination, total: files.length }));

        const start = (pagination.current - 1) * pagination.pageSize;
        const end = start + pagination.pageSize;
        setPaginationData(files.slice(start, end));
      });
    }
  }, [pagination.current, pagination.pageSize, opened]);

  return (
    <Modal
      title={t('dataList')}
      size={600}
      opened={opened}
      onClose={onClose}
      withCloseButton
      centered
      className={classes.dataListModal}
      style={{
        // display: 'flex',
        // '.mantine-Modal-inner': {
        justifyContent: 'left !important',
        // },
      }}
    >
      <Stack align="end">
        <Table className={classes.table}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t('index')}</Table.Th>
              <Table.Th>{t('dataName')}</Table.Th>
              <Table.Th>{t('createdTime')}</Table.Th>
              {/* <Table.Th>文件大小</Table.Th> */}
              <Table.Th>{t('operation')}</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {paginationData.map((item, index) => (
              <Table.Tr key={item.name}>
                <Table.Td>{index + 1}</Table.Td>
                <Table.Td>{item.name}</Table.Td>
                <Table.Td>{dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss')}</Table.Td>
                {/* <Table.Td>{formatSize(item.size)}</Table.Td> */}
                <td style={{ width: 100 }}>
                  <Group>
                    <ActionIcon
                      variant="light"
                      color="blue"
                      onClick={() => handleDownloadData(item.name)}
                      loading={loadingStates[item.name] || false}
                    >
                      <Download />
                    </ActionIcon>
                    <ActionIcon
                      variant="light"
                      color="red"
                      onClick={() => handleDeleteData(item.name)}
                    >
                      <Trash />
                    </ActionIcon>
                  </Group>
                </td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Stack>

      <Pagination
        size={'sm'}
        total={pagination.total / pagination.pageSize}
        value={pagination.current}
        onChange={(page) => setPagination((pagination) => ({ ...pagination, current: page }))}
        mt={14}
      />
    </Modal>
  );
};

export default DataListModal;
