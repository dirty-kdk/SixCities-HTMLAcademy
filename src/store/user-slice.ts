import { createSlice } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../types/authorization';
import { checkAuth, login, logout, setAuthorizationStatus } from './action';

type UserState = {
  authorizationStatus: AuthorizationStatus;
};

const initialState: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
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
      .addCase(checkAuth.fulfilled, (state) => {
        state.authorizationStatus = AuthorizationStatus.Authorized;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.authorizationStatus = AuthorizationStatus.NotAuthorized;
      })
      .addCase(login.fulfilled, (state) => {
        state.authorizationStatus = AuthorizationStatus.Authorized;
      })
      .addCase(login.rejected, (state) => {
        state.authorizationStatus = AuthorizationStatus.NotAuthorized;
      })
      .addCase(logout, (state) => {
        state.authorizationStatus = AuthorizationStatus.NotAuthorized;
      });
  },
});

export const userReducer = userSlice.reducer;
