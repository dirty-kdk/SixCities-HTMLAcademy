import { createReducer } from '@reduxjs/toolkit';
import { CITIES } from '../const';
import type { City } from '../const';
import type { Offer } from '../types/offer';
import { changeCity, fetchOffer, fetchOffers } from './action';
import { AuthorizationStatus } from '../types/authorization';
import { setAuthorizationStatus, checkAuth, login, logout } from './action';

type State = {
  city: City;
  offers: Offer[];
  currentOffer: Offer | null;
  isOfferLoading: boolean;
  offerLoadingError: string | null;
  isOffersLoading: boolean;
  offersLoadingError: string | null;
  authorizationStatus: AuthorizationStatus;
}

const initialState: State = {
  city: CITIES[0],
  offers: [],
  currentOffer: null,
  isOfferLoading: false,
  offerLoadingError: null,
  isOffersLoading: false,
  offersLoadingError: null,
  authorizationStatus: AuthorizationStatus.Unknown,
};

export const reducer = createReducer(initialState, (builder) => {
  builder.addCase(changeCity, (state, action) => {
    state.city = action.payload;
  })
    .addCase(fetchOffers.pending, (state) => {
      state.isOffersLoading = true;
      state.offersLoadingError = null;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.isOffersLoading = false;
    })
    .addCase(fetchOffers.rejected, (state, action) => {
      state.isOffersLoading = false;
      state.offersLoadingError = action.error.message ?? 'Failed to load offers';
    })
    .addCase(fetchOffer.pending, (state) => {
      state.currentOffer = null;
      state.isOfferLoading = true;
      state.offerLoadingError = null;
    })
    .addCase(fetchOffer.fulfilled, (state, action) => {
      state.currentOffer = action.payload;
      state.isOfferLoading = false;
    })
    .addCase(fetchOffer.rejected, (state, action) => {
      state.isOfferLoading = false;
      state.offerLoadingError = action.error.message ?? 'Failed to load offer';
    })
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
});
