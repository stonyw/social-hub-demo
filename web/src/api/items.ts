import type { ContentItem } from '@shared/types';
import { api } from './base';

export interface ItemsResponse {
  items: ContentItem[];
  total: number;
}

export interface ItemsQuery {
  accountId?: number;
  lifecycle?: string;
  limit?: number;
  offset?: number;
}

export const itemsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getItems: builder.query<ItemsResponse, ItemsQuery | void>({
      query: (params) => ({ url: '/items', params: params ?? undefined }),
      providesTags: ['Item'],
    }),
  }),
});

export const { useGetItemsQuery } = itemsApi;
