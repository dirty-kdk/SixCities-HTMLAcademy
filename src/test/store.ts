import { configureStore } from '@reduxjs/toolkit';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { reducer } from '../store/reducer';

export function createTestStore() {
  const api = axios.create();
  const mock = new MockAdapter(api, { onNoMatch: 'throwException' });
  const store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
      thunk: { extraArgument: api },
    }),
  });
  return { store, mock };
}
