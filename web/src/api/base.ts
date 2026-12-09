import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const TOKEN_STORAGE_KEY = 'social-hub.access-token';

export const getToken = (): string => localStorage.getItem(TOKEN_STORAGE_KEY) ?? '';

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
};

export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    prepareHeaders: (headers) => {
      const token = getToken();
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Access', 'Account', 'Item', 'Run', 'Report', 'Media', 'Env', 'Settings'],
  endpoints: () => ({}),
});
