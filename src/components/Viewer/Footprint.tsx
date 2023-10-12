import { useEffect, useState, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line, Trail } from '@react-three/drei';
import { useSocket } from '../../context/socket';
import useSettingStore from '../../store/setting';

const Footprint = () => {
  const { socket } = useSocket();
  const [points, setPoints] = useState<THREE.Vector3[]>([new THREE.Vector3(0, 0, 0)]);
  const { size, visible, color } = useSettingStore((state) => state.appearance.footprint);


  useEffect(() => {
    socket?.on('BaseStatus', (msg) => {
      const { position } = msg.currentPose;
      const { x, y, z } = position;
      const newPoint = new THREE.Vector3(x, y, z);
      setPoints((prevPoints) => {
        const lastPoint = prevPoints[prevPoints.length - 1];
        const distance = newPoint.distanceTo(lastPoint);

        if (distance >= 0.1) {
          return [...prevPoints, newPoint];
        }
        return prevPoints; // 如果距离小于0.1m，返回原数组
      });
    });
  }, [socket]);

  return (
    <>
      <Line points={points} linewidth={size} color={color} visible={visible} />
    </>
  );
};

export default Footprint;
