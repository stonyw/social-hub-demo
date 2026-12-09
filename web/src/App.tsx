import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import TokenGate from './components/TokenGate';
import PagePlaceholder from './components/PagePlaceholder';
import SettingsPage from './pages/SettingsPage';
import { useGetAccessStatusQuery } from './api/access';
import { getToken } from './api/base';
import { useServerEvents } from './api/ws';
import { setAuthorized } from './store/authSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';

function AuthenticatedApp() {
  useServerEvents();
  const dispatch = useAppDispatch();
  const { isSuccess } = useGetAccessStatusQuery();

  useEffect(() => {
    if (isSuccess) dispatch(setAuthorized());
  }, [isSuccess, dispatch]);

  return (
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
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/collection" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  const status = useAppSelector((state) => state.auth.status);

  if (status === 'unauthorized' || !getToken()) {
    return (
      <BrowserRouter>
        <TokenGate />
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <AuthenticatedApp />
    </BrowserRouter>
  );
}
