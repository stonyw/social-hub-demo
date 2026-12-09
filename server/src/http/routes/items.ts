import type { FastifyInstance } from 'fastify';
import { listItems } from '../../db/repo';

export function registerItems(app: FastifyInstance): void {
  app.get('/api/items', async (request) => {
    const query = request.query as {
      accountId?: string;
      lifecycle?: string;
      analyzed?: string;
      limit?: string;
      offset?: string;
    };
    const accountId = query.accountId ? Number(query.accountId) : undefined;
    const limit = Math.min(Number(query.limit ?? 50) || 50, 200);
    const offset = Math.max(Number(query.offset ?? 0) || 0, 0);
    return listItems({
      accountId: Number.isFinite(accountId) ? accountId : undefined,
      lifecycle: query.lifecycle || undefined,
      analyzed: query.analyzed === '1' || query.analyzed === 'true' ? true : undefined,
      limit,
      offset,
    });
  });

  app.get('/api/items/:id', async (request, reply) => {
    const id = Number((request.params as { id: string }).id);
    const item = listItems({ id, limit: 1, offset: 0 }).items[0];
    if (!item) return reply.code(404).send({ error: 'not_found' });
    return item;
  });
}
