import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import type { Offer } from '../types/offer';
import type { City } from '../const';
import { createAction } from '@reduxjs/toolkit';
import type { AuthorizationStatus, AuthInfo } from '../types/authorization';
import { LoginPayload } from '../types/authorization';

export const changeCity = createAction<City>('main/changeCity');
export const setAuthorizationStatus = createAction<AuthorizationStatus>('user/setAuthorizationStatus');
export const logout = createAction('user/logout');
export const checkAuth = createAsyncThunk<
  AuthInfo,
  void,
  ThunkConfig
>(
  'user/checkAuth',
  async (_, { extra: api }) => {
    const response = await api.get<AuthInfo>('/login');
    return response.data;
  }
);
export const login = createAsyncThunk<
  AuthInfo,
  LoginPayload,
  ThunkConfig
>(
  'user/login',
  async (credentials, { extra: api }) => {
    const response = await api.post<AuthInfo>('/login', credentials);
    localStorage.setItem('token', response.data.token);
    return response.data;
  }
);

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

export const fetchOffer = createAsyncThunk<Offer, string, ThunkConfig>(
  'data/fetchOffer',
  async (offerId, { extra: api }) => {
    const response = await api.get<Offer>(`/offers/${offerId}`);
    return response.data;
  }
);
