import { create } from 'zustand';

let timer: ReturnType<typeof setTimeout>;

interface DeviceStore {
  sn: string;
  status: 'online' | 'offline' | 'mapping' | 'error';
  recording: boolean;
  usage: {
    cpu: number;
    memory: number;
    disk: number;
  };
  recordingTime: number;
  networks: {
    ip: string;
    gw: string;
    netMask: string;
  };

  setSn: (sn: string) => void;
  setStatus: (status: DeviceStore['status']) => void;
  setRecording: (recording: DeviceStore['recording']) => void;
  setUsage: (usage: DeviceStore['usage']) => void;
  setRecordingTime: (recordingTime: DeviceStore['recordingTime']) => void;
  setNetworks: (networks: DeviceStore['networks']) => void;
}

const useDeviceStore = create<DeviceStore>((set, get) => ({
  sn: import.meta.env.VITE_DEVICE_SN as string,
  status: 'offline',
  recording: false,
  recordingTime: 0,
  usage: {
    cpu: 0,
    memory: 0,
    disk: 0,
  },
  networks: JSON.parse(
    localStorage.getItem('networks') ||
      '{"ip": "192.168.1.251", "gw": "192.168.1.1", "netMask": "255.255.0.0"}'
  ),

  setSn: (sn) => set({ sn }),
  setStatus: (status) => set({ status }),
  setRecording: (recording) => {
    set({ recording });
    // 结束录制时，重置录制时间
    if (!recording) {
      set({ recordingTime: 0 });
    }

    // 开始录制时并且计时器为空，启动计时器，每秒更新录制时间
    if (recording && !timer) {
      timer = setInterval(() => {
        const { recordingTime } = get();
        set({ recordingTime: recordingTime + 1 });
      }, 1000);
    }
  },
  setUsage: (usage) => set({ usage }),
  setRecordingTime: (recordingTime) => set({ recordingTime }),
  setNetworks: (networks) => set({ networks }),
}));

export default useDeviceStore;
