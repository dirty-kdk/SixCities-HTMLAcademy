import { createReducer } from '@reduxjs/toolkit';
import { CITIES } from '../const';
import type { City } from '../const';
import type { Offer } from '../types/offer';
import type { Review } from '../types/offer';
import { changeCity, fetchOffer, fetchOffers, fetchNearbyOffers, fetchReviews, sendReview } from './action';
import { AuthorizationStatus } from '../types/authorization';
import { setAuthorizationStatus, checkAuth, login, logout } from './action';

type State = {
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
  authorizationStatus: AuthorizationStatus;
}

const initialState: State = {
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
      state.reviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    })
    .addCase(sendReview.rejected, (state, action) => {
      state.isReviewSending = false;
      state.reviewSendingError = action.error.message ?? 'Failed to send review';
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
