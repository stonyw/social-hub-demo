import { configureStore } from '@reduxjs/toolkit';
import { api } from '../api/base';
import connectionReducer from './connectionSlice';

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    connection: connectionReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
