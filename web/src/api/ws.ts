import { useEffect } from 'react';
import type { ServerEvent } from '@shared/types';
import { api, getToken } from './base';
import { eventReceived, setStatus } from '../store/connectionSlice';
import { useAppDispatch } from '../store/hooks';

const RECONNECT_DELAY_MS = 2000;

export function useServerEvents(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let socket: WebSocket | null = null;
    let timer: number | undefined;
    let disposed = false;

    const connect = (): void => {
      dispatch(setStatus('connecting'));
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const token = getToken();
      const query = token ? `?token=${encodeURIComponent(token)}` : '';
      socket = new WebSocket(`${protocol}://${window.location.host}/ws${query}`);

      socket.onopen = () => dispatch(setStatus('connected'));
      socket.onmessage = (message) => {
        const event = JSON.parse(String(message.data)) as ServerEvent;
        dispatch(eventReceived(event));
        if (event.type === 'collect.run') {
          dispatch(api.util.invalidateTags(['Run', 'Account', 'Item']));
        } else if (event.type === 'analysis.run') {
          dispatch(api.util.invalidateTags(['Run', 'Item', 'Report']));
        } else if (event.type === 'media.run') {
          dispatch(api.util.invalidateTags(['Media', 'Item']));
        }
      };
      socket.onclose = () => {
        dispatch(setStatus('disconnected'));
        if (!disposed) timer = window.setTimeout(connect, RECONNECT_DELAY_MS);
      };
      socket.onerror = () => socket?.close();
    };

    connect();

    return () => {
      disposed = true;
      if (timer) window.clearTimeout(timer);
      socket?.close();
    };
  }, [dispatch]);
}
