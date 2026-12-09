import type { ContentItem, ItemDetailSnapshot } from '@shared/types';
import { api } from './base';

export interface ItemsResponse {
  items: ContentItem[];
  total: number;
}

export interface ItemSnapshotsResponse {
  snapshots: ItemDetailSnapshot[];
}

export interface ItemsQuery {
  accountId?: number;
  lifecycle?: string;
  analyzed?: boolean;
  limit?: number;
  offset?: number;
}

export const itemsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getItems: builder.query<ItemsResponse, ItemsQuery | void>({
      query: (params) => ({ url: '/items', params: params ?? undefined }),
      providesTags: ['Item'],
    }),
    getItem: builder.query<ContentItem, number>({
      query: (id) => `/items/${id}`,
      providesTags: ['Item'],
    }),
    getItemSnapshots: builder.query<ItemSnapshotsResponse, number>({
      query: (id) => `/items/${id}/snapshots`,
      providesTags: ['Item'],
    }),
  }),
});

export const { useGetItemsQuery, useGetItemQuery, useGetItemSnapshotsQuery } = itemsApi;
