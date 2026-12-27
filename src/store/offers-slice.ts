import { createSelector, createSlice } from '@reduxjs/toolkit';
import { CITIES } from '../const';
import type { City } from '../const';
import type { Offer, Review } from '../types/offer';
import { fetchOffer, fetchOffers, fetchNearbyOffers, fetchReviews, sendReview, changeCity, fetchFavoriteOffers, changeFavoriteStatus, logout } from './action';
import type { RootState } from './index';
import type { SortType } from '../types/sort';

type OffersState = {
  city: City;
  offers: Offer[];
  favoriteOffers: Offer[];
  isFavoritesLoading: boolean;
  favoritesLoadingError: string | null;
  areFavoritesLoaded: boolean;
  favoriteUpdatingIds: string[];
  currentOffer: Offer | null;
  currentOfferId: string | null;
  currentOfferRequestId: string | null;
  isOfferLoading: boolean;
  offerLoadingError: string | null;
  offerNotFound: boolean;
  nearbyOffers: Offer[];
  nearbyError: string | null;
  reviewsError: string | null;
  reviews: Review[];
  isReviewSending: boolean;
  reviewSendingError: string | null;
  isOffersLoading: boolean;
  offersLoadingError: string | null;
};

const initialState: OffersState = {
  city: CITIES[0],
  offers: [],
  favoriteOffers: [],
  isFavoritesLoading: false,
  favoritesLoadingError: null,
  areFavoritesLoaded: false,
  favoriteUpdatingIds: [],
  currentOffer: null,
  currentOfferId: null,
  currentOfferRequestId: null,
  isOfferLoading: false,
  offerLoadingError: null,
  offerNotFound: false,
  nearbyOffers: [],
  nearbyError: null,
  reviewsError: null,
  reviews: [],
  isReviewSending: false,
  reviewSendingError: null,
  isOffersLoading: false,
  offersLoadingError: null,
};

const newestFirst = (a: Review, b: Review) => Date.parse(b.date) - Date.parse(a.date);

const offersSlice = createSlice({
  name: 'offers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(changeCity, (state, action) => {
        state.city = action.payload;
      })
      .addCase(logout, (state) => {
        state.favoriteOffers = [];
        state.areFavoritesLoaded = false;
        state.favoritesLoadingError = null;
        state.offers = state.offers.map((offer) => ({ ...offer, isFavorite: false }));
        if (state.currentOffer) {
          state.currentOffer.isFavorite = false;
        }
        state.nearbyOffers = state.nearbyOffers.map((offer) => ({ ...offer, isFavorite: false }));
      })
      .addCase(fetchOffers.pending, (state) => {
        state.isOffersLoading = true;
        state.offersLoadingError = null;
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        const favoriteIds = new Set(state.favoriteOffers.map((offer) => offer.id));
        state.offers = state.areFavoritesLoaded
          ? action.payload.map((offer) => ({ ...offer, isFavorite: favoriteIds.has(offer.id) }))
          : action.payload;
        state.isOffersLoading = false;
      })
      .addCase(fetchOffers.rejected, (state, action) => {
        state.isOffersLoading = false;
        state.offersLoadingError = action.error.message ?? 'Failed to load offers';
      })
      .addCase(fetchFavoriteOffers.pending, (state) => {
        state.isFavoritesLoading = true;
        state.favoritesLoadingError = null;
      })
      .addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
        state.favoriteOffers = action.payload;
        state.isFavoritesLoading = false;
        state.areFavoritesLoaded = true;
        const favoriteIds = new Set(action.payload.map((offer) => offer.id));
        state.offers = state.offers.map((offer) => ({ ...offer, isFavorite: favoriteIds.has(offer.id) }));
        if (state.currentOffer) {
          state.currentOffer.isFavorite = favoriteIds.has(state.currentOffer.id);
        }
        state.nearbyOffers = state.nearbyOffers.map((offer) => ({ ...offer, isFavorite: favoriteIds.has(offer.id) }));
      })
      .addCase(fetchFavoriteOffers.rejected, (state, action) => {
        state.isFavoritesLoading = false;
        state.favoritesLoadingError = action.payload ?? action.error.message ?? 'Failed to load favorites';
        state.areFavoritesLoaded = action.payload !== '401';
      })
      .addCase(changeFavoriteStatus.pending, (state, action) => {
        if (!state.favoriteUpdatingIds.includes(action.meta.arg.offerId)) {
          state.favoriteUpdatingIds.push(action.meta.arg.offerId);
        }
      })
      .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
        const updatedOffer = action.payload;
        state.favoriteUpdatingIds = state.favoriteUpdatingIds.filter((id) => id !== updatedOffer.id);
        const offerIndex = state.offers.findIndex((offer) => offer.id === updatedOffer.id);
        if (offerIndex !== -1) {
          state.offers[offerIndex] = { ...state.offers[offerIndex], ...updatedOffer };
        }
        if (state.currentOffer?.id === updatedOffer.id) {
          state.currentOffer = { ...state.currentOffer, ...updatedOffer };
        }
        const nearbyOfferIndex = state.nearbyOffers.findIndex((offer) => offer.id === updatedOffer.id);
        if (nearbyOfferIndex !== -1) {
          state.nearbyOffers[nearbyOfferIndex] = { ...state.nearbyOffers[nearbyOfferIndex], ...updatedOffer };
        }
        const favoriteIndex = state.favoriteOffers.findIndex((offer) => offer.id === updatedOffer.id);
        if (updatedOffer.isFavorite && favoriteIndex === -1) {
          state.favoriteOffers.push(updatedOffer);
        } else if (updatedOffer.isFavorite && favoriteIndex !== -1) {
          state.favoriteOffers[favoriteIndex] = { ...state.favoriteOffers[favoriteIndex], ...updatedOffer };
        } else if (!updatedOffer.isFavorite && favoriteIndex !== -1) {
          state.favoriteOffers.splice(favoriteIndex, 1);
        }
        state.areFavoritesLoaded = true;
      })
      .addCase(changeFavoriteStatus.rejected, (state, action) => {
        state.favoriteUpdatingIds = state.favoriteUpdatingIds.filter((id) => id !== action.meta.arg.offerId);
        if (action.payload === '401') {
          state.areFavoritesLoaded = false;
          state.favoritesLoadingError = 'Authorization is required to change favorites';
        }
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
        state.nearbyError = null;
        state.nearbyOffers = [];
      })
      .addCase(fetchNearbyOffers.fulfilled, (state, action) => {
        state.nearbyOffers = action.payload;
      })
      .addCase(fetchNearbyOffers.rejected, (state) => {
        state.nearbyError = 'Unable to load nearby offers.';
        state.nearbyOffers = [];
      })
      .addCase(fetchReviews.pending, (state) => {
        state.reviewsError = null;
        state.reviewSendingError = null;
        state.reviews = [];
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.reviews = [...action.payload].sort(newestFirst);
      })
      .addCase(fetchReviews.rejected, (state) => {
        state.reviewsError = 'Unable to load reviews.';
        state.reviews = [];
      })
      .addCase(sendReview.pending, (state) => {
        state.isReviewSending = true;
        state.reviewSendingError = null;
      })
      .addCase(sendReview.fulfilled, (state, action) => {
        state.isReviewSending = false;
        state.reviews.push(action.payload);
        state.reviews.sort(newestFirst);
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

export const selectFavoriteOffers = createSelector(
  [selectOffersState],
  (state) => state.favoriteOffers
);

export const selectFavoriteCount = createSelector(
  [selectFavoriteOffers],
  (favoriteOffers) => favoriteOffers.length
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
