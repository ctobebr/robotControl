import { useState } from 'react';

import { Cone, Cylinder } from '@react-three/drei';
import { useEffect } from 'react';
import * as THREE from 'three';
import { useSocket } from '../../context/socket';
import useSettingStore from '../../store/setting';

const Location = () => {
  const { size, visible, color } = useSettingStore((state) => state.appearance.location);
  const { socket } = useSocket();
  const [position, setPosition] = useState<[number, number, number]>([0, 0, 0]);
  const [rotation, setRotation] = useState<[number, number, number]>([0, 0, 0]);

  useEffect(() => {
    socket?.on('BaseStatus', (msg) => {
      const { position, orientation } = msg.currentPose;
      setPosition([position.x, position.y, position.z]);
      // orientation is quaternion, convert to euler
      const euler = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion(orientation.x, orientation.y, orientation.z, orientation.w)
      );
      setRotation([euler.x, euler.y, euler.z]);
    });
  }, [socket]);

  return (
    <group
      position={position}
      rotation={rotation}
      up={[0, 0, 1]}
      visible={visible}
      scale={[size, size, size]}
    >
      <Cone
        args={[0.05, 0.08, 64]}
        position={[0.1, 0, 0]}
        rotation={[Math.PI / 2, 0, -Math.PI / 2]}
      >
        <meshNormalMaterial />
      </Cone>
      <Cylinder args={[0.02, 0.02, 0.15, 64]} rotation={[Math.PI / 2, 0, -Math.PI / 2]}>
        <meshNormalMaterial />
      </Cylinder>
    </group>
  );
};

export default Location;
