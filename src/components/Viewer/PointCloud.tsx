import { load, registerLoaders, setLoaderOptions } from '@loaders.gl/core';
import { DracoLoader } from '@loaders.gl/draco';
import { useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { useSocket } from '../../context/socket';
import useSettingStore from '../../store/setting';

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
    clipBoxPosition: {
      value: new THREE.Vector3(0, 0, 0),
    },
    clipBoxRotation: {
      value: new THREE.Vector3(0, 0, 0),
    },
    clipBoxScale: {
      value: new THREE.Vector3(0, 0, 0),
    },
    clipBoxInside: {
      value: false,
    },
    clipBoxEnabled: {
      value: true,
    },
    opacity: { value: 0.3 },
  },
  vertexShader: `
    uniform float size;
    uniform vec3 clipBoxPosition;
    uniform vec3 clipBoxRotation;
    uniform vec3 clipBoxScale;
    uniform bool clipBoxInside;
    uniform bool clipBoxEnabled;
    uniform bool sizeAttenuation;
    varying vec3 vColor;
    
    bool isInsideBox(vec3 point, vec3 boxPosition, vec3 boxRotation, vec3 boxScale) {
      // Transform the point into the box's local space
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
    
      // Check if the point is inside the box
      if(localPos.x > -boxScale.x/2.0 && localPos.x < boxScale.x/2.0 &&
         localPos.y > -boxScale.y/2.0 && localPos.y < boxScale.y/2.0 &&
         localPos.z > -boxScale.z/2.0 && localPos.z < boxScale.z/2.0) {
           return true;
      }
      return false;
    }
    
    void main() {
      if(clipBoxEnabled) {
        bool inside = isInsideBox(position, clipBoxPosition, clipBoxRotation, clipBoxScale);
        if(clipBoxInside && !inside || !clipBoxInside && inside) {
          // Clip the point
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }
      }
      vColor = color;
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
          uniform bool reverse;
          uniform vec3 boxPosition;
          uniform vec3 boxSize;
          uniform float opacity;
          
          varying vec3 vPosition;
          varying vec3 vColor;
  
          void main() {
    
            gl_FragColor = vec4( vColor, opacity );
    
          }
      `,
  vertexColors: true,
  transparent: true,
});

const PointCloud = () => {
  const [points, setPoints] = useState<THREE.BufferGeometry[]>([]);
  const { socket } = useSocket();
  const { size, alpha, sizeAttenuation } = useSettingStore((state) => state.appearance.points);
  const { clip } = useSettingStore((state) => state.tools);
  const { camera } = useThree();
  const [totalVertexCount, setTotalVertexCount] = useState<number>(0);

  useEffect(() => {
    socket?.on('PointCloud', (msg) => {
      load(msg, DracoLoader, { worker: false }).then((data) => {
        const { POSITION, COLOR_0 } = data.attributes;

        const { vertexCount, boundingBox } = data.header;

        const minVertex = boundingBox[0];
        const maxVertex = boundingBox[1];
        const depth = Math.abs(maxVertex[2] - minVertex[2]);

        console.log(boundingBox);

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('color', new THREE.BufferAttribute(COLOR_0.value, 3, true));
        geometry.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(POSITION.value, POSITION.size)
        );

        setPoints((prev) => [...prev, geometry]);
      });
    });
  }, [socket]);

  useEffect(() => {
    PointCloudMaterial.uniforms.size.value = size;
    PointCloudMaterial.uniforms.opacity.value = alpha;
    PointCloudMaterial.uniforms.sizeAttenuation.value = sizeAttenuation;
  }, [size, alpha, sizeAttenuation]);

  useEffect(() => {
    PointCloudMaterial.uniforms.clipBoxPosition.value = new THREE.Vector3(
      clip.position[0],
      clip.position[1],
      clip.position[2]
    );
    PointCloudMaterial.uniforms.clipBoxRotation.value = new THREE.Vector3(
      clip.rotation[0],
      clip.rotation[1],
      clip.rotation[2]
    );
    PointCloudMaterial.uniforms.clipBoxScale.value = new THREE.Vector3(
      clip.scale[0],
      clip.scale[1],
      clip.scale[2]
    );
    PointCloudMaterial.uniforms.clipBoxInside.value = clip.inside;
    PointCloudMaterial.uniforms.clipBoxEnabled.value = clip.enabled;
  }, [clip]);

  return (
    <group up={[0, 0, 1]}>
      {points.map((point, index) => {
        return <points key={index} geometry={point} material={PointCloudMaterial}></points>;
      })}
    </group>
  );
};

export default PointCloud;
