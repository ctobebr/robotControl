import { OrbitControls, StatsGl } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import useSettingStore from '../../store/setting';
import Axes from './Axes';
import Camera from './Camera';
import ClipVolume from './ClipVolume';
import Location from './Location';
import PointCloud from './PointCloud';
import Scaleplate from './Scaleplate';
import Footprint from './Footprint';

const Viewer = () => {
  const { stats } = useSettingStore((state) => state.tools);
  return (
    <>
      <Canvas
        flat
        gl={{ antialias: false }}
        dpr={Math.max(window.devicePixelRatio, 2)}
        style={{
          background: 'radial-gradient(#223344, #001122)',
        }}
      >
        <Axes />
        <Scaleplate />
        <ClipVolume />
        <OrbitControls makeDefault enableDamping />
        <Location />
        <Footprint />
        <PointCloud />
        <Camera />

        {stats.enabled && <StatsGl />}
      </Canvas>
    </>
  );
};

export default Viewer;
