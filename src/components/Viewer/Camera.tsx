import { PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useSocket } from '../../context/socket';
import useSettingStore from '../../store/setting';

const Camera = () => {
  const { socket } = useSocket();
  const { camera } = useThree();

  const { fov, isFirstPerson, follow, followMode } = useSettingStore((state) => state.camera);
  const [hasSetCamera, setHasSetCamera] = useState(false); // 添加一个状态来标记是否已经设置过相机视角

  const latestPosition = useRef<THREE.Vector3 | null>(null); // 用于存储最新位置
  const latestOrientation = useRef<THREE.Quaternion | null>(null);
  const cameraTarget = useRef(new THREE.Vector3()); // 创建一个 ref 存储相机目标位置

  useEffect(() => {
    if (!socket) {
      return;
    }

    socket.on('BaseStatus', (msg) => {
      const { currentPose } = msg;

      const { position, orientation } = currentPose;
      const { x, y, z } = position;
      const { x: qx, y: qy, z: qz, w: qw } = orientation;
      latestOrientation.current = new THREE.Quaternion(qx, qy, qz, qw);

      const cameraOffset = useSettingStore.getState().camera.offset;

      latestPosition.current = new THREE.Vector3(x, y, z).add(
        new THREE.Vector3(cameraOffset[0], cameraOffset[1], cameraOffset[2])
      );
    });
  }, [socket]);

  // 在这里进行每一帧的更新
  useFrame(() => {
    if (latestPosition.current && latestOrientation.current) {
      if (isFirstPerson) {
        const target = new THREE.Vector3(0.5, 0, 0);

        const euler = new THREE.Euler().setFromQuaternion(latestOrientation.current);

        if (followMode === 'pose') {
          target.applyEuler(euler).add(latestPosition.current);
        } else {
          target
            .applyEuler(new THREE.Euler().fromArray([0, 0, euler.z]))
            .add(latestPosition.current);
        }

        if (follow) {
          // 当 cameraFollow 为 true 时，每一帧都调整相机视角
          camera.position.lerp(latestPosition.current, 0.1);
          cameraTarget.current.lerp(target, 0.1);
          camera.lookAt(cameraTarget.current);
        } else if (!hasSetCamera) {
          // 当 cameraFollow 为 false 时，只调整一次相机视角
          camera.position.lerp(latestPosition.current, 0.1);
          cameraTarget.current.lerp(target, 0.1);
          camera.lookAt(cameraTarget.current);
          setHasSetCamera(true); // 设置相机视角后，将标志设置为 true
        }
      } else {
        if (follow) {
          camera.position.lerp(new THREE.Vector3(10, 10, 10), 0.1);
          cameraTarget.current.lerp(new THREE.Vector3(0, 0, 0), 0.1);
          camera.lookAt(cameraTarget.current);
        } else if (!hasSetCamera) {
          camera.position.lerp(new THREE.Vector3(10, 10, 10), 0.1);
          cameraTarget.current.lerp(new THREE.Vector3(0, 0, 0), 0.1);
          camera.lookAt(cameraTarget.current);
          setHasSetCamera(true);
        }
      }
    }
  });

  // 每次切换视角时，将标志设置为 false
  useEffect(() => {
    setHasSetCamera(false);
  }, [isFirstPerson]);

  return <PerspectiveCamera makeDefault up={[0, 0, 1]} fov={fov} position={[10, 10, 10]} />;
};

export default Camera;
