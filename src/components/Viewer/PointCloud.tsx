import { load, registerLoaders, setLoaderOptions } from '@loaders.gl/core';
import { DracoLoader } from '@loaders.gl/draco';
import { useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { useSocket } from '../../context/socket';
import useSettingStore from '../../store/setting';
import { Scales } from '@phosphor-icons/react';

registerLoaders([DracoLoader]);

setLoaderOptions({
  modules: {
    'draco_wasm_wrapper.js': '/draco_wasm_wrapper.js',
    'draco_decoder.wasm': '/draco_decoder.wasm', // NOTE: importing `wasm` requires bundler config
  },
});

const PointCloudMaterial = new THREE.ShaderMaterial({
  uniforms: {
    diffuse: {
      value: new THREE.Color('aqua'),
    },
    size: {
      value: 0.1,
    },
    scale: {
      value: 1,
    },
    sizeAttenuation: {
      value: true,
    },
    // clipBoxes: {
    //   value: [
    //     {
    //       position: new THREE.Vector3(0, 0, 0),
    //       rotation: new THREE.Vector3(0, 0, 0),
    //       Scale: new THREE.Vector3(0, 0, 0),
    //       inside: false,
    //       enable: true,
    //     },
    //     {
    //       position: new THREE.Vector3(0, 0, 0),
    //       rotation: new THREE.Vector3(0, 0, 0),
    //     },
    //   ],
    // },
    clipBoxPosition1: {
      value: new THREE.Vector3(0, 0, 0),
    },
    clipBoxRotation1: {
      value: new THREE.Vector3(0, 0, 0),
    },
    clipBoxScale1: {
      value: new THREE.Vector3(0, 0, 0),
    },
    clipBoxInside1: {
      value: false,
    },
    clipBoxEnabled1: {
      value: true,
    },
    clipBoxPosition2: {
      value: new THREE.Vector3(0, 0, 0),
    },
    clipBoxSize2: {
      value: new THREE.Vector3(1000, 1000, 1000),
    },
    clipBoxReverse2: {
      value: false,
    },
    opacity: { value: 0.3 },
  },
  vertexShader: `
    uniform float size;
    uniform vec3 clipBoxPosition1;
    uniform vec3 clipBoxRotation1;
    uniform vec3 clipBoxScale1;
    uniform bool clipBoxInside1;
    uniform bool clipBoxEnabled1;
    uniform bool sizeAttenuation;
    varying vec3 vPosition;
    varying vec3 vColor;
    
    bool isInsideBox(vec3 point, vec3 boxPosition, vec3 boxRotation, vec3 boxScale) {
      // 将点转换为盒子的局部空间
      mat4 rotationMatrix = mat4(
        cos(boxRotation.y) * cos(boxRotation.z), 
        cos(boxRotation.y) * sin(boxRotation.z), 
        -sin(boxRotation.y), 
        0.0,
        sin(boxRotation.x) * sin(boxRotation.y) * cos(boxRotation.z) - cos(boxRotation.x) * sin(boxRotation.z), 
        sin(boxRotation.x) * sin(boxRotation.y) * sin(boxRotation.z) + cos(boxRotation.x) * cos(boxRotation.z), 
        sin(boxRotation.x) * cos(boxRotation.y), 
        0.0,
        cos(boxRotation.x) * sin(boxRotation.y) * cos(boxRotation.z) + sin(boxRotation.x) * sin(boxRotation.z), 
        cos(boxRotation.x) * sin(boxRotation.y) * sin(boxRotation.z) - sin(boxRotation.x) * cos(boxRotation.z), 
        cos(boxRotation.x) * cos(boxRotation.y), 
        0.0,
        boxPosition.x, boxPosition.y, boxPosition.z, 1.0
      );
      vec3 localPos = vec3(inverse(rotationMatrix) * vec4(point, 1.0));
    
      // 检查点是否在方框内
      if(localPos.x > -boxScale.x/2.0 && localPos.x < boxScale.x/2.0 &&
         localPos.y > -boxScale.y/2.0 && localPos.y < boxScale.y/2.0 &&
         localPos.z > -boxScale.z/2.0 && localPos.z < boxScale.z/2.0) {
           return true;
      }
      return false;
    }
    
    void main() {
      if(clipBoxEnabled1) {
        bool inside = isInsideBox(position, clipBoxPosition1, clipBoxRotation1, clipBoxScale1);
        if(clipBoxInside1 && !inside || !clipBoxInside1 && inside) {
          // Clip the point
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }
      }
      vColor = color;
      vPosition = position;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      if (sizeAttenuation) {
          gl_PointSize = size * (30.0 / -mvPosition.z);
      } else {
            gl_PointSize = size * 10.0;
      }
      gl_Position = projectionMatrix * mvPosition;
    }
    
      `,
  fragmentShader: `
        
          uniform vec3 diffuse;
          uniform bool clipBoxReverse2;
          uniform vec3 clipBoxPosition2;
          uniform vec3 clipBoxSize2;
          uniform float opacity;
          
          varying vec3 vPosition;
          varying vec3 vColor;
  
          void main() {
    
            vec3 halfSize = clipBoxSize2 * 0.5;
            vec3 absLocalPosition = abs(clipBoxPosition2 - vPosition);
            if (clipBoxReverse2) {
              if (absLocalPosition.x > halfSize.x || absLocalPosition.y > halfSize.y || absLocalPosition.z < halfSize.z) {discard;}
            } else {
              if(absLocalPosition.x > halfSize.x || absLocalPosition.y > halfSize.y || absLocalPosition.z > halfSize.z) {discard;}
            }

            gl_FragColor = vec4( vColor, opacity );
    
          }
      `,
  vertexColors: true,
  transparent: true,
});

const PointCloud = () => {
  const [firstPoints, setFirstPoints] = useState<THREE.BufferGeometry[]>([]);
  const [thirdPoints, setThirdPoints] = useState<THREE.BufferGeometry[]>([]);
  const { socket } = useSocket();
  const { appearance, setAppearance } = useSettingStore((state) => state);
  const {  size, alpha, sizeAttenuation, height, reverse } = useSettingStore(
    (state) => state.appearance.points
  );
  const { collectionMode } = useSettingStore((state) => state.appearance);

  const { fov, isFirstPerson, follow, followMode } = useSettingStore((state) => state.camera);

  const { clip } = useSettingStore((state) => state.tools);
  const { camera } = useThree();
  const [totalVertexCount, setTotalVertexCount] = useState<number>(0);
  const [minVertex, setMinVertex] = useState<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const [maxVertex, setMaxVertex] = useState<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const [maxLong, setMaxLong] = useState<number>(0);
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [maxHeight, setMaxHeight] = useState<number>(0);
  useEffect(() => {
    let minX = 0;
    let minY = 0;
    let minZ = 0;
    let maxX = 0;
    let maxY = 0;
    let maxZ = 0;

    socket?.on('PointCloud', (msg) => {
      load(msg, DracoLoader, { worker: false }).then((data) => {
        const { POSITION, COLOR_0 } = data.attributes;

        const { vertexCount, boundingBox } = data.header;

        if (minX > boundingBox[0][0]) {
          minX = boundingBox[0][0];
        }
        if (minY > boundingBox[0][1]) {
          minY = boundingBox[0][1];
        }
        if (minZ > boundingBox[0][2]) {
          minZ = boundingBox[0][2];
        }
        if (maxX < boundingBox[1][0]) {
          maxX = boundingBox[1][0];
        }
        if (maxY < boundingBox[1][1]) {
          maxY = boundingBox[1][1];
        }
        if (maxZ < boundingBox[1][2]) {
          maxZ = boundingBox[1][2];
        }

        setMinVertex(new THREE.Vector3(minX, minY, minZ));
        setMaxVertex(new THREE.Vector3(maxX, maxY, maxZ));

        setMaxLong((Math.abs(maxX) + Math.abs(minX)));
        setMaxWidth((Math.abs(maxY) + Math.abs(minY)));
        setMaxHeight((Math.abs(maxZ) + Math.abs(minZ)));

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('color', new THREE.BufferAttribute(COLOR_0.value, 3, true));
        geometry.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(POSITION.value, POSITION.size)
        );

        setFirstPoints((prev) => {
          if (prev.length >= 100) {
            prev.shift(); // 移除数组第一个元素
          }
          return [...prev, geometry];
        });
        if (collectionMode === 'work') {
          setThirdPoints((prev) => {
            const newData = [...prev, geometry];
            if (newData.length > 3000) {
              newData.shift(); // 超过50000条数据，删除最早的数据
            }
            return newData;
          });
        } else {
          setThirdPoints((prev) => [...prev, geometry]);
        }
      });
    });
  }, [socket, collectionMode]);

  // 监听collectionMode变化，处理已存储的数据
  useEffect(() => {
    if (collectionMode === 'work') {
      // 切换到掌机模式时，限制thirdPoints数组长度为3000
      setThirdPoints((prev) => {
        if (prev.length > 3000) {
          return prev.slice(-3000); // 保留最新的3000个点云
        }
        return prev;
      });
    }
    // 切换到桌面模式时不需要特殊处理，保持所有数据
  }, [collectionMode]);

  useEffect(() => {
    PointCloudMaterial.uniforms.size.value = size;
    PointCloudMaterial.uniforms.opacity.value = alpha;
    PointCloudMaterial.uniforms.sizeAttenuation.value = sizeAttenuation;
  }, [size, alpha, sizeAttenuation]);

  useEffect(() => {
    PointCloudMaterial.uniforms.clipBoxPosition1.value = new THREE.Vector3(
      clip.position[0],
      clip.position[1],
      clip.position[2]
    );
    PointCloudMaterial.uniforms.clipBoxRotation1.value = new THREE.Vector3(
      clip.rotation[0],
      clip.rotation[1],
      clip.rotation[2]
    );
    PointCloudMaterial.uniforms.clipBoxScale1.value = new THREE.Vector3(
      clip.scale[0],
      clip.scale[1],
      clip.scale[2]
    );
    PointCloudMaterial.uniforms.clipBoxInside1.value = clip.inside;
    PointCloudMaterial.uniforms.clipBoxEnabled1.value = clip.enabled;
  }, [clip]);

  useEffect(() => {
    PointCloudMaterial.uniforms.clipBoxPosition2.value = new THREE.Vector3(
      0,
      0,
      (maxVertex.z + minVertex.z) / 2 -
      (1.2 * maxHeight * (100 - height[1]) * 0.01) / 2 +
      (1.2 * maxHeight * height[0] * 0.01) / 2
    );

    PointCloudMaterial.uniforms.clipBoxSize2.value = new THREE.Vector3(
      1.5 * maxLong,
      1.5 * maxWidth,
      1.2 * maxHeight * (height[1] - height[0]) * 0.01
    );
    PointCloudMaterial.uniforms.clipBoxReverse2.value = reverse;

  }, [height, maxLong, maxWidth, maxHeight, minVertex, maxVertex, reverse]);

  return (
    <group up={[0, 0, 1]}>
      {isFirstPerson ? (
        <>
          {firstPoints.map((point, index) => {
            return <points key={index} geometry={point} material={PointCloudMaterial}></points>;
          })}
        </>
      ) : (
        <>
          {thirdPoints.map((point, index) => {
            return <points key={index} geometry={point} material={PointCloudMaterial}></points>;
          })}
        </>
      )}
    </group>
  );
};

export default PointCloud;
