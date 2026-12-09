import type { FastifyInstance } from 'fastify';
import { eventBus } from '../../events';

const HEARTBEAT_MS = 25_000;

export function registerWs(app: FastifyInstance): void {
  app.get('/ws', { websocket: true }, (socket) => {
    const send = (payload: unknown): void => {
      if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(payload));
    };

    send({ type: 'hello', ts: new Date().toISOString() });

    const off = eventBus.on((event) => send(event));
    const heartbeat = setInterval(() => send({ type: 'status', ts: new Date().toISOString() }), HEARTBEAT_MS);

    const cleanup = (): void => {
      clearInterval(heartbeat);
      off();
    };
    socket.on('close', cleanup);
    socket.on('error', cleanup);
  });
}
