import { Alert, Box, Chip, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { useGetEnvQuery } from '../api/env';

function EnvRow({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ py: 0.5 }} alignItems={{ sm: 'center' }}>
      <Typography variant="body2" sx={{ minWidth: 120, fontWeight: 600 }}>
        {label}
      </Typography>
      <Chip size="small" color={ok ? 'success' : 'warning'} label={ok ? '可用' : '缺失'} />
      <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
        {value}
      </Typography>
    </Stack>
  );
}

export default function CollectionPage() {
  const { data: env, isLoading } = useGetEnvQuery();

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>
        抓取管理
      </Typography>
      <Stack spacing={2}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            环境健康
          </Typography>
          {isLoading || !env ? (
            <LinearProgress />
          ) : (
            <Box>
              <EnvRow label="Node" value={env.node.version} ok={env.node.ok} />
              <EnvRow label="专用 Chrome" value={env.chrome.path ?? '未找到 Chrome / Edge，可在设置中指定路径'} ok={Boolean(env.chrome.path)} />
              <EnvRow label="ffmpeg" value={env.ffmpeg.path ? `${env.ffmpeg.path}（${env.ffmpeg.source}）` : '未找到，媒体处理不可用'} ok={Boolean(env.ffmpeg.path)} />
              <EnvRow label="Python" value={env.python.path ? `${env.python.version} · ${env.python.path}` : '未找到，L1 与 ASR 加速将降级'} ok={Boolean(env.python.path)} />
              <EnvRow label="CDP 端口" value={String(env.cdpPort)} ok />
              <EnvRow label="数据目录" value={env.dataDir} ok />
            </Box>
          )}
        </Paper>
        <Alert severity="info">账号库、采集执行记录与登录态体检将在 P1 落地。</Alert>
      </Stack>
    </Box>
  );
}
