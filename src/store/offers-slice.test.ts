import { describe, it, expect } from 'vitest';
import { CITIES } from '../const';
import { addFavorite, nearby, offer, review, saved, submission } from '../test/fixtures';
import { offersReducer as reduce } from './offers-slice';
import {
  changeCity, changeFavoriteStatus, fetchFavoriteOffers, fetchNearbyOffers,
  fetchOffer, fetchOffers, fetchReviews, logout, sendReview
} from './action';

const initial = reduce(undefined, { type: 'init' });
const id = offer.id;
const error = new Error('Offline');

describe('Offer list', () => {
  it('starts in Paris with empty lists and no active requests', () => {
    expect(initial).toMatchObject({
      city: CITIES[0], offers: [], currentOffer: null, reviews: [], nearbyOffers: [],
      favoriteOffers: [], isOffersLoading: false, isOfferLoading: false, isReviewSending: false,
    });
  });

  it('changes the selected city', () => {
    expect(reduce(initial, changeCity(CITIES[3])).city).toEqual(CITIES[3]);
  });

  it('clears the old error while loading and stores the result', () => {
    const loading = reduce({ ...initial, offersLoadingError: 'Offline' }, fetchOffers.pending('list', undefined));
    expect(loading).toMatchObject({ isOffersLoading: true, offersLoadingError: null });
    expect(reduce(loading, fetchOffers.fulfilled([offer], 'list', undefined)))
      .toMatchObject({ offers: [offer], isOffersLoading: false });
  });

  it('stops loading on failure', () => {
    const state = reduce({ ...initial, isOffersLoading: true }, fetchOffers.rejected(error, 'list', undefined));
    expect(state).toMatchObject({ offersLoadingError: 'Offline', isOffersLoading: false });
  });
});

describe('Offer details', () => {
  const loading = reduce({ ...initial, currentOffer: nearby, offerNotFound: true }, fetchOffer.pending('new', id));

  it('clears stale details and records the request', () => {
    expect(loading).toMatchObject({
      currentOffer: null, currentOfferId: id, currentOfferRequestId: 'new',
      isOfferLoading: true, offerNotFound: false,
    });
  });

  it('accepts the current response', () => {
    expect(reduce(loading, fetchOffer.fulfilled(offer, 'new', id)))
      .toMatchObject({ currentOffer: offer, isOfferLoading: false, currentOfferRequestId: null });
  });

  it('ignores stale successes and failures', () => {
    expect(reduce(loading, fetchOffer.fulfilled(nearby, 'old', nearby.id))).toBe(loading);
    expect(reduce(loading, fetchOffer.rejected(null, 'old', nearby.id, '404'))).toBe(loading);
  });

  it.each(['404', 'Offline'])('distinguishes missing offers from other errors (%s)', (message) => {
    expect(reduce(loading, fetchOffer.rejected(null, 'new', id, message))).toMatchObject({
      isOfferLoading: false, offerNotFound: message === '404',
      offerLoadingError: message === '404' ? null : message,
    });
  });

  it('loads nearby offers and clears them on a new request or error', () => {
    const loaded = reduce(initial, fetchNearbyOffers.fulfilled([nearby], 'near', id));
    expect(loaded.nearbyOffers).toEqual([nearby]);
    expect(reduce(loaded, fetchNearbyOffers.pending('next', id)).nearbyOffers).toEqual([]);
    expect(reduce(loaded, fetchNearbyOffers.rejected(error, 'near', id)).nearbyOffers).toEqual([]);
  });
});

describe('Reviews', () => {
  const loaded = reduce(initial, fetchReviews.fulfilled([review], 'list', id));
  const sending = reduce({ ...loaded, reviewSendingError: 'Previous error' }, sendReview.pending('post', submission));

  it('loads reviews and clears them on a new request or error', () => {
    expect(loaded.reviews).toEqual([review]);
    expect(reduce(loaded, fetchReviews.pending('next', id)).reviews).toEqual([]);
    expect(reduce(loaded, fetchReviews.rejected(error, 'list', id)).reviews).toEqual([]);
  });

  it('adds the new review in date order and stops sending', () => {
    expect(sending).toMatchObject({ isReviewSending: true, reviewSendingError: null });
    const latest = { ...review, id: 'latest', date: '2025-04-01T10:00:00Z' };
    expect(reduce(sending, sendReview.fulfilled(latest, 'post', submission)))
      .toMatchObject({ isReviewSending: false, reviews: [latest, review] });
  });

  it('keeps existing reviews when sending fails', () => {
    expect(reduce(sending, sendReview.rejected(error, 'post', submission)))
      .toMatchObject({ isReviewSending: false, reviews: [review], reviewSendingError: 'Offline' });
  });
});

describe('Favorites', () => {
  const state = { ...initial, offers: [offer, nearby], currentOffer: offer, nearbyOffers: [offer] };
  const loading = reduce(state, fetchFavoriteOffers.pending('list', undefined));
  const loaded = reduce(loading, fetchFavoriteOffers.fulfilled([saved], 'list', undefined));
  const updating = reduce(state, changeFavoriteStatus.pending('save', addFavorite));

  it('synchronizes all copies of the saved offer', () => {
    expect(loading.isFavoritesLoading).toBe(true);
    expect(loaded).toMatchObject({
      isFavoritesLoading: false, areFavoritesLoaded: true, favoriteOffers: [saved],
      offers: [saved, nearby], currentOffer: saved, nearbyOffers: [saved],
    });
    expect(reduce(loaded, fetchOffers.fulfilled([offer], 'later', undefined)).offers).toEqual([saved]);
  });

  it('records a failed list request', () => {
    expect(reduce(loading, fetchFavoriteOffers.rejected(error, 'list', undefined)))
      .toMatchObject({ isFavoritesLoading: false, favoritesLoadingError: 'Offline' });
  });

  it('adds once, then removes the offer from all views', () => {
    expect(updating.favoriteUpdatingIds).toEqual([id]);
    const success = changeFavoriteStatus.fulfilled(saved, 'save', addFavorite);
    const added = reduce(updating, success);
    expect(added).toMatchObject({
      favoriteUpdatingIds: [], favoriteOffers: [saved], offers: [saved, nearby],
      currentOffer: saved, nearbyOffers: [saved],
    });
    expect(reduce(added, success).favoriteOffers).toEqual([saved]);
    const remove = changeFavoriteStatus.fulfilled(offer, 'remove', { offerId: id, status: 0 });
    expect(reduce(added, remove)).toMatchObject({
      favoriteOffers: [], offers: [offer, nearby], currentOffer: offer, nearbyOffers: [offer],
    });
  });

  it('unlocks the button without saving after a failed request', () => {
    expect(reduce(updating, changeFavoriteStatus.rejected(error, 'save', addFavorite)))
      .toMatchObject({ favoriteUpdatingIds: [], favoriteOffers: [], currentOffer: offer });
  });

  it('resets saved flags on logout', () => {
    expect(reduce(loaded, logout())).toMatchObject({
      favoriteOffers: [], areFavoritesLoaded: false, offers: [offer, nearby],
      nearbyOffers: [offer], currentOffer: offer,
    });
  });
});
