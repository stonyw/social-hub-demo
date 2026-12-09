export interface HealthStatus {
  status: 'ok';
  version: string;
  platform: string;
  nodeVersion: string;
  startedAt: string;
  listen: { host: string; port: number };
  lanAddresses: string[];
}

export type ServerEvent =
  | { type: 'hello'; ts: string }
  | { type: 'status'; ts: string; dataAsOf?: string }
  | { type: 'collect.run'; ts: string; runId: number; accountId: number | null; status: string; message?: string }
  | { type: 'analysis.run'; ts: string; runId: number; itemId: number; status: string; layer?: string; message?: string }
  | { type: 'host.guidance'; ts: string; action: string; message: string; status: 'waiting' | 'done' };
