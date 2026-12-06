import { createSelector, createSlice } from '@reduxjs/toolkit';
import { CITIES } from '../const';
import type { City } from '../const';
import type { Offer, Review } from '../types/offer';
import { fetchOffer, fetchOffers, fetchNearbyOffers, fetchReviews, sendReview, changeCity } from './action';
import type { RootState } from './index';
import type { SortType } from '../types/sort';

type OffersState = {
  city: City;
  offers: Offer[];
  currentOffer: Offer | null;
  currentOfferId: string | null;
  currentOfferRequestId: string | null;
  isOfferLoading: boolean;
  offerLoadingError: string | null;
  offerNotFound: boolean;
  nearbyOffers: Offer[];
  reviews: Review[];
  isReviewSending: boolean;
  reviewSendingError: string | null;
  isOffersLoading: boolean;
  offersLoadingError: string | null;
};

const initialState: OffersState = {
  city: CITIES[0],
  offers: [],
  currentOffer: null,
  currentOfferId: null,
  currentOfferRequestId: null,
  isOfferLoading: false,
  offerLoadingError: null,
  offerNotFound: false,
  nearbyOffers: [],
  reviews: [],
  isReviewSending: false,
  reviewSendingError: null,
  isOffersLoading: false,
  offersLoadingError: null,
};

const offersSlice = createSlice({
  name: 'offers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(changeCity, (state, action) => {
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
      .addCase(fetchOffer.pending, (state, action) => {
        state.currentOfferId = action.meta.arg;
        state.currentOfferRequestId = action.meta.requestId;
        state.currentOffer = null;
        state.isOfferLoading = true;
        state.offerLoadingError = null;
        state.offerNotFound = false;
      })
      .addCase(fetchOffer.fulfilled, (state, action) => {
        if (state.currentOfferRequestId !== action.meta.requestId) {
          return;
        }
        state.currentOffer = action.payload;
        state.isOfferLoading = false;
        state.currentOfferRequestId = null;
      })
      .addCase(fetchOffer.rejected, (state, action) => {
        if (state.currentOfferRequestId !== action.meta.requestId) {
          return;
        }
        state.isOfferLoading = false;
        state.currentOfferRequestId = null;
        state.offerNotFound = action.payload === '404';
        state.offerLoadingError = action.payload === '404' ? null : action.payload ?? action.error.message ?? 'Failed to load offer';
      })
      .addCase(fetchNearbyOffers.pending, (state) => {
        state.nearbyOffers = [];
      })
      .addCase(fetchNearbyOffers.fulfilled, (state, action) => {
        state.nearbyOffers = action.payload;
      })
      .addCase(fetchNearbyOffers.rejected, (state) => {
        state.nearbyOffers = [];
      })
      .addCase(fetchReviews.pending, (state) => {
        state.reviews = [];
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.reviews = action.payload;
      })
      .addCase(fetchReviews.rejected, (state) => {
        state.reviews = [];
      })
      .addCase(sendReview.pending, (state) => {
        state.isReviewSending = true;
        state.reviewSendingError = null;
      })
      .addCase(sendReview.fulfilled, (state, action) => {
        state.isReviewSending = false;
        state.reviews.push(action.payload);
        state.reviews.sort((firstReview, secondReview) => new Date(secondReview.date).getTime() - new Date(firstReview.date).getTime());
      })
      .addCase(sendReview.rejected, (state, action) => {
        state.isReviewSending = false;
        state.reviewSendingError = action.payload ?? action.error.message ?? 'Failed to send review';
      });
  },
});

export const offersReducer = offersSlice.reducer;

const selectOffersState = (state: RootState) => state.offers;

export const selectCity = createSelector(
  [selectOffersState],
  (state) => state.city
);

export const selectOffers = createSelector(
  [selectOffersState],
  (state) => state.offers
);

export const selectOffersByCity = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city.name)
);

export const selectSortedOffers = createSelector(
  [selectOffersByCity, (_state: RootState, sort: SortType) => sort],
  (offers, sort) => {
    const sortedOffers = [...offers];
    if (sort === 'Price: low to high') {
      sortedOffers.sort((firstOffer, secondOffer) => firstOffer.price - secondOffer.price);
    } else if (sort === 'Price: high to low') {
      sortedOffers.sort((firstOffer, secondOffer) => secondOffer.price - firstOffer.price);
    } else if (sort === 'Top rated first') {
      sortedOffers.sort((firstOffer, secondOffer) => secondOffer.rating - firstOffer.rating);
    }
    return sortedOffers;
  }
);
