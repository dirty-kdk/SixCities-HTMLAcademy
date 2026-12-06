import { createReducer } from '@reduxjs/toolkit';
import { CITIES } from '../const';
import type { City } from '../const';
import type { Offer } from '../types/offer';
import { changeCity, fetchOffers } from './action';

type State = {
  city: City;
  offers: Offer[];
  isOffersLoading: boolean;
  offersLoadingError: string | null;
}

const initialState: State = {
  city: CITIES[0],
  offers: [],
  isOffersLoading: false,
  offersLoadingError: null,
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
    });
});
