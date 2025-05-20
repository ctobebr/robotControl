import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SettingStore {
  appearance: {
    collectionMode: 'demo' | 'work';
    points: {
      size: number;
      alpha: number;
      shape: 'square' | 'circle';
      sizeAttenuation: boolean;
      visible: boolean;
      height: Array<number>;
      reverse: boolean;
    };
    scaleplate: {
      size: number;
      alpha: number;
      shape: 'grid' | 'polar';
      division: number;
      color: string;
      visible: boolean;
    };
    axes: {
      size: number;
      visible: boolean;
    };
    footprint: {
      size: number;
      alpha: number;
      color: string;
      visible: boolean;
    };
    location: {
      size: number;
      color: string;
      visible: boolean;
    };
  };
  setAppearance: (appearance: SettingStore['appearance']) => void;

  camera: {
    fov: number;
    follow: boolean;
    followMode: 'pose' | 'position';
    isFirstPerson: boolean;
    offset: [number, number, number];
  };
  setCamera: (camera: SettingStore['camera']) => void;

  tools: {
    clip: {
      enabled: boolean;
      visible: boolean;
      position: [number, number, number];
      rotation: [number, number, number];
      scale: [number, number, number];
      inside: boolean;
    };
    stats: {
      enabled: boolean;
    };
  };

  setTools: (tools: SettingStore['tools']) => void;
  reset: () => void;
}

const defaultState = {
  appearance: {
    collectionMode: 'demo' as 'demo' | 'work',
    points: {
      size: 0.2,
      alpha: 0.5,
      shape: 'circle' as 'square' | 'circle',
      sizeAttenuation: false,
      visible: true,
      height: [0, 100],
      reverse: false,
    },
    scaleplate: {
      size: 10,
      alpha: 0.3,
      shape: 'grid' as 'grid' | 'polar',
      division: 10,
      storkeWidth: 1,
      color: '#00ff00',
      visible: true,
    },
    axes: {
      size: 5,
      visible: true,
    },
    footprint: {
      size: 1,
      alpha: 0.5,
      color: '#fa6400',
      visible: true,
    },
    location: {
      size: 1,
      color: '#f00',
      visible: false,
    },
  },
  camera: {
    fov: 70,
    follow: false,
    followMode: 'position' as 'pose' | 'position',
    isFirstPerson: false,
    offset: [0, 0, 0] as [number, number, number],
  },
  tools: {
    clip: {
      enabled: false,
      visible: true,
      position: [0, 0, 0] as [number, number, number],
      rotation: [0, 0, 0] as [number, number, number],
      scale: [1, 1, 1] as [number, number, number],
      inside: false,
    },
    stats: {
      enabled: false,
    },
  },
};

const useSettingStore = create<SettingStore>()(
  persist(
    (set) => ({
      ...defaultState,

      setAppearance: (appearance) => {
        set({ appearance });
      },

      setCamera: (camera) => {
        set({ camera });
      },

      setTools: (tools) => {
        set({ tools });
      },

      reset: () => {
        set(defaultState);
      },
    }),
    {
      name: 'setting-storage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => {
        const filteredState = Object.fromEntries(
          Object.entries(state).filter(([_, value]) => typeof value !== 'function')
        );
        return filteredState;
      },
    }
  )
);

export default useSettingStore;
