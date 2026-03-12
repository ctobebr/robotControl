import '@mantine/core/styles.css';  // Mantine UI 库核心CSS样式
import { MantineProvider, ColorSchemeScript } from '@mantine/core'; // MantineProvider： Mantine 的顶级 Provider，用于注入主题、颜色模式等配置到整个应用。 // ColorSchemeScript：一个特殊的 <script> 标签，用于在页面加载时同步系统/用户偏好的暗色/亮色模式，避免闪烁（FOUC）。
import { Router } from './Router';
import { theme } from './theme';
import { SocketProvider } from './context/socket'; // 导入自定义的 WebSocket 上下文 Provider（用于在整个应用中共享 socket 连接状态）。
import { ModalsProvider } from '@mantine/modals'; // Mantine 的模态框（弹窗）需要此 Provider 才能工作（通过 hook 调用模态框）
import './App.css'

export default function App() {
  return (
    <>
      <ColorSchemeScript forceColorScheme="dark" defaultColorScheme="dark" />
      <MantineProvider theme={theme} forceColorScheme="dark" defaultColorScheme="dark">
        <ModalsProvider>
          <SocketProvider>
            <Router />
          </SocketProvider>
        </ModalsProvider>
      </MantineProvider>
    </>
  );
}
