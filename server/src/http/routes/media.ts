import fs from 'node:fs';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getArtifact, getItem, listArtifacts } from '../../db/repo';
import { cacheUsage, clearCache, resolveArtifactPath, resolveCachedPath, setQuotaGb } from '../../media/cache';
import { enqueueDownload, mediaQueueState } from '../../media/queue';

const quotaBody = z.object({ gb: z.number().min(1).max(2000) });

export function registerMedia(app: FastifyInstance): void {
  app.get('/api/media/cache', async () => ({ ...cacheUsage(), queue: mediaQueueState() }));

  app.put('/api/media/quota', async (request) => {
    const { gb } = quotaBody.parse(request.body);
    setQuotaGb(gb);
    return { ...cacheUsage(), queue: mediaQueueState() };
  });

  app.post('/api/media/cache/clear', async () => {
    const items = clearCache();
    return { cleared: items, ...cacheUsage(), queue: mediaQueueState() };
  });

  app.post('/api/items/:id/download', async (request, reply) => {
    const id = Number((request.params as { id: string }).id);
    if (!getItem(id)) return reply.code(404).send({ error: 'not_found' });
    return reply.code(202).send({ queued: enqueueDownload(id) });
  });

  app.get('/api/items/:id/artifacts', async (request, reply) => {
    const id = Number((request.params as { id: string }).id);
    if (!getItem(id)) return reply.code(404).send({ error: 'not_found' });
    return listArtifacts(id).map((artifact) => ({
      kind: artifact.kind,
      bytes: artifact.bytes,
      createdAt: artifact.created_at,
    }));
  });

  app.get('/api/media/artifact', async (request, reply) => {
    const { itemId, kind } = request.query as { itemId?: string; kind?: string };
    const artifact = itemId && kind ? getArtifact(Number(itemId), kind) : null;
    if (!artifact) return reply.code(404).send({ error: 'not_found' });

    const resolved = resolveArtifactPath(artifact.path);
    if (!resolved) return reply.code(404).send({ error: 'not_found' });

    const stat = fs.statSync(resolved);
    reply.header('Content-Type', resolved.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg');
    reply.header('Content-Length', stat.size);
    return reply.send(fs.createReadStream(resolved));
  });

  app.get('/api/media/file', async (request, reply) => {
    const { itemId } = request.query as { itemId?: string };
    const item = itemId ? getItem(Number(itemId)) : null;
    if (!item?.media_path) return reply.code(404).send({ error: 'not_cached' });

    const resolved = resolveCachedPath(item.media_path);
    if (!resolved) return reply.code(404).send({ error: 'not_cached' });

    const stat = fs.statSync(resolved);
    reply.header('Content-Type', resolved.endsWith('.mp4') ? 'video/mp4' : 'application/octet-stream');
    reply.header('Content-Length', stat.size);
    return reply.send(fs.createReadStream(resolved));
  });
}
