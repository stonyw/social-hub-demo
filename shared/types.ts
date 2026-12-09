export interface HealthStatus {
  status: 'ok';
  version: string;
  platform: string;
  nodeVersion: string;
  startedAt: string;
  listen: { host: string; port: number };
  lanAddresses: string[];
}
