import { Box, Edges, TransformControls } from '@react-three/drei';
import { useRef, useState } from 'react';
import useSettingStore from '../../store/setting';

const TRANSFORM_MODES = ['translate', 'scale', 'rotate'] as const;
type TRANSFORM_MODE = (typeof TRANSFORM_MODES)[number];

const ClipVolume = () => {
  const [mode, setMode] = useState<TRANSFORM_MODE>(TRANSFORM_MODES[0]);
  const boxRef = useRef<THREE.Mesh>(null!);

  const { tools, setTools } = useSettingStore((state) => state);
  const { clip } = tools;

  const handleTransformChange = (e?: THREE.Event | undefined) => {
    // get object position orientation
    if (!boxRef.current) {
      return;
    }
    // @ts-ignore
    const { position, rotation, scale } = boxRef.current;
    setTools({
      ...tools,
      clip: {
        ...clip,
        position: [position.x, position.y, position.z],
        rotation: [rotation.x, rotation.y, rotation.z],
        scale: [scale.x, scale.y, scale.z],
      },
    });
  };

  if (clip.enabled) {
    return (
      <group
        onContextMenu={() =>
          setMode(TRANSFORM_MODES[(TRANSFORM_MODES.indexOf(mode) + 1) % TRANSFORM_MODES.length])
        }
      >
        <group visible={clip.visible}>
          <TransformControls
            mode={mode}
            size={0.5}
            object={boxRef.current}
            enabled={clip.enabled && clip.visible}
            onObjectChange={handleTransformChange}
          />
        </group>

        <Box args={[1, 1, 1]} position={[0, 0, 0]} ref={boxRef}>
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          <Edges color={clip.visible ? 'hotpink' : 'black'} />
        </Box>
      </group>
    );
  } else {
    return null;
  }
};

export default ClipVolume;
