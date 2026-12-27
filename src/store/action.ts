import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import type { Offer } from '../types/offer';
import type { Review } from '../types/offer';
import { isAxiosError } from 'axios';
import type { City } from '../const';
import { createAction } from '@reduxjs/toolkit';
import type { AuthorizationStatus, AuthInfo } from '../types/authorization';
import type { LoginPayload } from '../types/authorization';
import type { RootState } from './index';
import { TOKEN_KEY } from '../api';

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
  async (credentials, { extra: api, rejectWithValue }) => {
    try {
      const response = await api.post<AuthInfo>('/login', credentials);
      localStorage.setItem(TOKEN_KEY, response.data.token);
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        const responseData = error.response?.data as { message?: string; error?: string } | undefined;
        return rejectWithValue(responseData?.message ?? responseData?.error ?? error.message);
      }
      return rejectWithValue('Unable to sign in. Please try again.');
    }
  }
);

type ThunkConfig = {
  extra: AxiosInstance;
  rejectValue: string;
  state: RootState;
};

export const fetchOffers = createAsyncThunk<Offer[], void, ThunkConfig>(
  'data/fetchOffers',
  async (_, { extra: api }) => {
    const response = await api.get<Offer[]>('/offers');
    return response.data;
  }
);

export const fetchFavoriteOffers = createAsyncThunk<Offer[], void, ThunkConfig>(
  'data/fetchFavoriteOffers',
  async (_, { extra: api, rejectWithValue }) => {
    try {
      const response = await api.get<Offer[]>('/favorite');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        return rejectWithValue(error.response?.status === 401 ? '401' : error.message);
      }
      return rejectWithValue('Failed to load favorites');
    }
  },
  {
    condition: (_, { getState }) => {
      const { isFavoritesLoading, areFavoritesLoaded } = getState().offers;
      return !isFavoritesLoading && !areFavoritesLoaded;
    },
  }
);

type ChangeFavoriteStatusPayload = {
  offerId: string;
  status: 0 | 1;
};

export const changeFavoriteStatus = createAsyncThunk<Offer, ChangeFavoriteStatusPayload, ThunkConfig>(
  'data/changeFavoriteStatus',
  async ({ offerId, status }, { extra: api, rejectWithValue }) => {
    try {
      const response = await api.post<Offer>(`/favorite/${offerId}/${status}`);
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        return rejectWithValue(error.response?.status === 401 ? '401' : error.message);
      }
      return rejectWithValue('Failed to update favorite');
    }
  }
);

export const fetchOffer = createAsyncThunk<Offer, string, ThunkConfig>(
  'data/fetchOffer',
  async (offerId, { extra: api, rejectWithValue }) => {
    try {
      const response = await api.get<Offer>(`/offers/${offerId}`);
      return response.data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        return rejectWithValue('404');
      }
      return rejectWithValue('Failed to load offer');
    }
  }
);

export const fetchNearbyOffers = createAsyncThunk<Offer[], string, ThunkConfig>(
  'data/fetchNearbyOffers',
  async (offerId, { extra: api }) => {
    const response = await api.get<Offer[]>(`/offers/${offerId}/nearby`);
    return response.data;
  }
);

export const fetchReviews = createAsyncThunk<Review[], string, ThunkConfig>(
  'data/fetchReviews',
  async (offerId, { extra: api }) => {
    const response = await api.get<Review[]>(`/comments/${offerId}`);
    return response.data;
  }
);

type SendReviewPayload = {
  offerId: string;
  comment: string;
  rating: number;
};

export const sendReview = createAsyncThunk<Review, SendReviewPayload, ThunkConfig>(
  'data/sendReview',
  async ({ offerId, comment, rating }, { extra: api }) => {
    const response = await api.post<Review>(`/comments/${offerId}`, { comment, rating });
    return response.data;
  }
);
