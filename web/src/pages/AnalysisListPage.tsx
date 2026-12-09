import { useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  FormControl,
  InputLabel,
  LinearProgress,
  Link,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material';
import type { ContentItem } from '@shared/types';
import { useGetAccountsQuery } from '../api/accounts';
import { useGetItemsQuery } from '../api/items';

const ANALYSIS_LABEL: Record<string, { label: string; color: 'default' | 'info' | 'success' | 'warning' | 'error' }> = {
  none: { label: '未分析', color: 'default' },
  queued: { label: '排队中', color: 'default' },
  running: { label: '分析中', color: 'info' },
  partial: { label: '部分降级', color: 'warning' },
  done: { label: '已分析', color: 'success' },
  failed: { label: '失败', color: 'error' },
};

const CACHE_LABEL: Record<string, { label: string; color: 'default' | 'info' | 'success' | 'warning' }> = {
  none: { label: '未缓存', color: 'default' },
  downloading: { label: '下载中', color: 'info' },
  cached: { label: '已缓存', color: 'success' },
  evicted: { label: '已淘汰', color: 'warning' },
};

function formatCount(value: number | null): string {
  if (value === null) return '—';
  if (value >= 100_000_000) return `${(value / 100_000_000).toFixed(1)}亿`;
  if (value >= 10_000) return `${(value / 10_000).toFixed(1)}万`;
  return String(value);
}

function ItemTable({ items }: { items: ContentItem[] }) {
  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>作品</TableCell>
          <TableCell>账号</TableCell>
          <TableCell>发布时间</TableCell>
          <TableCell>赞/评/藏/转</TableCell>
          <TableCell>相对热度</TableCell>
          <TableCell>指标采样</TableCell>
          <TableCell>分析状态</TableCell>
          <TableCell>缓存</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item) => {
          const analysis = ANALYSIS_LABEL[item.analysisState] ?? { label: item.analysisState, color: 'default' as const };
          const cache = CACHE_LABEL[item.cacheState] ?? { label: item.cacheState, color: 'default' as const };
          return (
            <TableRow key={item.id} hover>
              <TableCell sx={{ maxWidth: 320 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  {item.isTop && <Chip size="small" label="置顶" />}
                  {item.lifecycle === 'breakout' && <Chip size="small" color="error" label="爆款" />}
                  <Link href={item.url} target="_blank" rel="noreferrer" underline="hover">
                    {item.title || item.platformId}
                  </Link>
                </Stack>
              </TableCell>
              <TableCell>{item.accountName || '—'}</TableCell>
              <TableCell>{item.publishedAt ? new Date(item.publishedAt).toLocaleString('zh-CN') : '—'}</TableCell>
              <TableCell>
                {formatCount(item.metrics.like)}/{formatCount(item.metrics.comment)}/{formatCount(item.metrics.collect)}/
                {formatCount(item.metrics.share)}
              </TableCell>
              <TableCell>
                {item.relativeHeat === null ? '—' : `${item.relativeHeat.toFixed(1)}×`}
              </TableCell>
              <TableCell>
                {item.metricsSampledAt ? new Date(item.metricsSampledAt).toLocaleString('zh-CN') : '—'}
              </TableCell>
              <TableCell>
                <Chip size="small" color={analysis.color} label={analysis.label} />
              </TableCell>
              <TableCell>
                <Chip size="small" color={cache.color} label={cache.label} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export default function AnalysisListPage() {
  const [accountId, setAccountId] = useState<number | undefined>(undefined);
  const [lifecycle, setLifecycle] = useState<'' | 'breakout'>('');
  const { data: accounts } = useGetAccountsQuery();
  const { data, isLoading } = useGetItemsQuery({ accountId, lifecycle: lifecycle || undefined, limit: 100 });

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>
        视频拆解 · 作品库
      </Typography>
      <Paper sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
          <Tabs value={lifecycle} onChange={(_event, next: '' | 'breakout') => setLifecycle(next)}>
            <Tab value="" label="全部作品" />
            <Tab value="breakout" label="爆款作品" />
          </Tabs>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel id="account-filter-label">账号</InputLabel>
            <Select
              labelId="account-filter-label"
              label="账号"
              value={accountId ?? ''}
              onChange={(event) => {
                const next = event.target.value as number | string;
                setAccountId(next === '' ? undefined : Number(next));
              }}
            >
              <MenuItem value="">全部账号</MenuItem>
              {(accounts ?? []).map((account) => (
                <MenuItem key={account.id} value={account.id}>
                  {account.name || account.platformId}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Typography variant="body2" color="text.secondary">
            共 {data?.total ?? 0} 条
          </Typography>
        </Stack>

        {isLoading ? (
          <LinearProgress />
        ) : !data || data.items.length === 0 ? (
          <Alert severity="info">还没有入库作品。先在「抓取管理」添加账号并采集。</Alert>
        ) : (
          <ItemTable items={data.items} />
        )}

        <Alert severity="info" sx={{ mt: 2 }}>
          指标缺失显示「—」（≠0）。爆款标记、相对热度与拆解报告在后续阶段接入。
        </Alert>
      </Paper>
    </Box>
  );
}
