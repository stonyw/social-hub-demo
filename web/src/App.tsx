import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import PagePlaceholder from './components/PagePlaceholder';
import { useServerEvents } from './api/ws';

export default function App() {
  useServerEvents();

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/collection" replace />} />
          <Route
            path="/collection"
            element={<PagePlaceholder title="抓取管理" description="账号库、采集执行与环境健康将在 P1 起逐步落地。" />}
          />
          <Route
            path="/analysis"
            element={<PagePlaceholder title="视频拆解" description="作品库与拆解报告将在 P2/P3 落地。" />}
          />
          <Route
            path="/settings"
            element={<PagePlaceholder title="设置" description="模型配置与访问配对将在 P0-03 落地。" />}
          />
          <Route path="*" element={<Navigate to="/collection" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
