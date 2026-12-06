import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import type { Offer } from '../types/offer';
import type { City } from '../const';
import { createAction } from '@reduxjs/toolkit';

export const changeCity = createAction<City>('main/changeCity');

type ThunkConfig = {
  extra: AxiosInstance;
  rejectValue: string;
};

export const fetchOffers = createAsyncThunk<Offer[], void, ThunkConfig>(
  'data/fetchOffers',
  async (_, { extra: api }) => {
    const response = await api.get<Offer[]>('/offers');
    return response.data;
  }
);
