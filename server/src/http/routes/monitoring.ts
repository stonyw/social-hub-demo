import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { detailQueueState, enqueueDueDetailUpdates } from '../../monitoring/detailQueue';
import { monitoringPolicy, setMonitoringPolicy } from '../../monitoring/policy';

const policyBody = z.object({
  windowDays: z.number().int().min(1).max(90).optional(),
  defaultPerDay: z.number().int().min(1).max(24).optional(),
  risingPerDay: z.number().int().min(1).max(24).optional(),
  hotPerDay: z.number().int().min(1).max(24).optional(),
});

export function registerMonitoring(app: FastifyInstance): void {
  app.get('/api/monitoring/policy', async () => ({ policy: monitoringPolicy(), queue: detailQueueState() }));

  app.put('/api/monitoring/policy', async (request) => {
    const patch = policyBody.parse(request.body);
    return { policy: setMonitoringPolicy(patch), queue: detailQueueState() };
  });

  app.post('/api/monitoring/detail/due', async (_request, reply) => {
    return reply.code(202).send({ queued: enqueueDueDetailUpdates(), queue: detailQueueState() });
  });
}
