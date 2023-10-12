import useSettingStore from '../../store/setting';

const Scaleplate = () => {
  const { size, division, color, alpha, visible, shape } = useSettingStore(
    (state) => state.appearance.scaleplate
  );

  if (shape === 'grid') {
    return (
      <gridHelper args={[size, division]} visible={visible} rotation={[Math.PI / 2, 0, 0]}>
        <lineBasicMaterial color={color} transparent opacity={alpha} />
      </gridHelper>
    );
  } else {
    return (
      <polarGridHelper args={[size, division]} visible={visible} rotation={[Math.PI / 2, 0, 0]}>
        <lineBasicMaterial color={color} transparent opacity={alpha} />
      </polarGridHelper>
    );
  }
};

export default Scaleplate;
