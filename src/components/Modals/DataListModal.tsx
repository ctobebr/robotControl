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

  const fetchFileData = async (): Promise<IData[]> => {
    const { data } = await axios.get(`http://${window.location.hostname}:9000/data`, { responseType: 'text' });
    const parser = new DOMParser();
    const doc = parser.parseFromString(data, 'text/html');
    const preTag = doc.getElementsByTagName('pre')[0];
    const textContent = preTag.textContent || '';

    const lines = textContent.split('\n').slice(1); // 去掉第一行（不包含文件信息）
    const files: IData[] = [];

    lines.forEach((line) => {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 4) {
        const name = parts[0].replace(/\/$/, '');
        const createdTime = `${parts[1]} ${parts[2]}`;
        const size = Number(parts[3]);

        files.push({ name, createdTime, size });
      }
    });
    setAllData(files.map((item) => item.name));
    // sort by createdTime
    files.sort((a, b) => {
      return dayjs(b.createdTime).valueOf() - dayjs(a.createdTime).valueOf();
    });
    return files;
  };

  const handleDownloadData = async (name: string) => {
    const url = `http://${window.location.hostname}:9000/data/${name}`;
    const response = await fetch(url);
    const html = await response.text(); // 将响应文本解析为HTML字符串
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const links = doc.querySelectorAll('a'); // 获取所有链接元素
    // 遍历链接元素，提取目录信息
    const directories: any = [];
    links.forEach((link) => {
      const href = link.getAttribute('href');
      if (href !== null && href !== '../') {
        directories.push(href); // 如果链接以'/'结尾，则表示是一个目录
      }
    });
    const zip = new JSZip();
    // 遍历文件数组，逐个将文件添加到压缩包中
    for (const file of directories) {
      const fileUrl = `http://${window.location.hostname}:9000/data/${name}/${file}`;
      const fileResponse = await fetch(fileUrl);
      const fileData = await fileResponse.blob();
      zip.file(file, fileData);
    }
    // 生成压缩包
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    // 下载压缩包
    saveAs(zipBlob, `${name}.zip`);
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
