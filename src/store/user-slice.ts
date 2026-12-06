import { createSlice } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../types/authorization';
import { changeFavoriteStatus, checkAuth, fetchFavoriteOffers, login, logout, setAuthorizationStatus } from './action';

type UserState = {
  authorizationStatus: AuthorizationStatus;
  email: string | null;
};

const initialState: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  email: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(setAuthorizationStatus, (state, action) => {
        state.authorizationStatus = action.payload;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.authorizationStatus = AuthorizationStatus.Authorized;
        state.email = action.payload.email;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.authorizationStatus = AuthorizationStatus.NotAuthorized;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.authorizationStatus = AuthorizationStatus.Authorized;
        state.email = action.payload.email;
      })
      .addCase(login.rejected, (state) => {
        state.authorizationStatus = AuthorizationStatus.NotAuthorized;
      })
      .addCase(logout, (state) => {
        state.authorizationStatus = AuthorizationStatus.NotAuthorized;
        state.email = null;
      })
      .addCase(fetchFavoriteOffers.rejected, (state, action) => {
        if (action.payload === '401') {
          state.authorizationStatus = AuthorizationStatus.NotAuthorized;
          state.email = null;
        }
      })
      .addCase(changeFavoriteStatus.rejected, (state, action) => {
        if (action.payload === '401') {
          state.authorizationStatus = AuthorizationStatus.NotAuthorized;
          state.email = null;
        }
      });
  },
});

export const userReducer = userSlice.reducer;
