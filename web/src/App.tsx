import { Alert, Box, CircularProgress, Container, Paper, Typography } from '@mui/material';
import { useGetHealthQuery } from './api/health';

export default function App() {
  const { data, isLoading, error } = useGetHealthQuery();

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          自媒体工作台
        </Typography>
        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size={18} />
            <Typography variant="body2">正在连接后端服务…</Typography>
          </Box>
        )}
        {error && <Alert severity="error">无法连接后端服务，请确认服务已启动。</Alert>}
        {data && (
          <Typography variant="body2" color="text.secondary">
            v{data.version} · {data.platform} · Node {data.nodeVersion} · 监听 {data.listen.host}:{data.listen.port}
          </Typography>
        )}
      </Paper>
    </Container>
  );
}
