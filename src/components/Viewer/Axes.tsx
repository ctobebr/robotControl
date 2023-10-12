import useSettingStore from '../../store/setting';

const Axes = () => {
  const { size, visible } = useSettingStore((state) => state.appearance.axes);
  return <axesHelper args={[size]} visible={visible} />;
};

export default Axes;
