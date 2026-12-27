import { describe, expect, it } from 'vitest';
import { createTestStore } from '../test/store';
import { addFavorite, nearby, offer, review, saved, submission, user } from '../test/fixtures';
import {
  checkAuth, fetchOffers, fetchOffer, fetchNearbyOffers, fetchReviews,
  fetchFavoriteOffers, sendReview, changeFavoriteStatus
} from './action';

describe('checkAuth', () => {
  it('returns the server response', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/login').reply(200, user);

    const result = await store.dispatch(checkAuth());

    expect(result.type).toBe(checkAuth.fulfilled.type);
    expect(result.payload).toEqual(user);
  });

  it('handles HTTP 401', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/login').reply(401);
    const result = await store.dispatch(checkAuth());
    expect(result.type).toBe(checkAuth.rejected.type);
    expect(result).toHaveProperty('error.message', expect.stringContaining('401'));
  });
});

describe('fetchOffers', () => {
  it('returns the server response', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/offers').reply(200, [offer]);

    const result = await store.dispatch(fetchOffers());

    expect(result.type).toBe(fetchOffers.fulfilled.type);
    expect(result.payload).toEqual([offer]);
  });

  it('handles HTTP 500', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/offers').reply(500);
    const result = await store.dispatch(fetchOffers());
    expect(result.type).toBe(fetchOffers.rejected.type);
    expect(result).toHaveProperty('error.message', expect.stringContaining('500'));
  });
});

describe('fetchOffer', () => {
  it('returns the server response', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/offers/flat').reply(200, offer);

    const result = await store.dispatch(fetchOffer(offer.id));

    expect(result.type).toBe(fetchOffer.fulfilled.type);
    expect(result.payload).toEqual(offer);
  });

  it('handles HTTP 404', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/offers/flat').reply(404);
    const result = await store.dispatch(fetchOffer(offer.id));
    expect(result.type).toBe(fetchOffer.rejected.type);
    expect(result.payload).toBe('404');
  });
});

describe('fetchNearbyOffers', () => {
  it('returns the server response', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/offers/flat/nearby').reply(200, [nearby]);

    const result = await store.dispatch(fetchNearbyOffers(offer.id));

    expect(result.type).toBe(fetchNearbyOffers.fulfilled.type);
    expect(result.payload).toEqual([nearby]);
  });

  it('handles HTTP 500', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/offers/flat/nearby').reply(500);
    const result = await store.dispatch(fetchNearbyOffers(offer.id));
    expect(result.type).toBe(fetchNearbyOffers.rejected.type);
    expect(result).toHaveProperty('error.message', expect.stringContaining('500'));
  });
});

describe('fetchReviews', () => {
  it('returns the server response', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/comments/flat').reply(200, [review]);

    const result = await store.dispatch(fetchReviews(offer.id));

    expect(result.type).toBe(fetchReviews.fulfilled.type);
    expect(result.payload).toEqual([review]);
  });

  it('handles HTTP 500', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/comments/flat').reply(500);
    const result = await store.dispatch(fetchReviews(offer.id));
    expect(result.type).toBe(fetchReviews.rejected.type);
    expect(result).toHaveProperty('error.message', expect.stringContaining('500'));
  });
});

describe('fetchFavoriteOffers', () => {
  it('returns the server response', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/favorite').reply(200, [saved]);

    const result = await store.dispatch(fetchFavoriteOffers());

    expect(result.type).toBe(fetchFavoriteOffers.fulfilled.type);
    expect(result.payload).toEqual([saved]);
  });

  it('handles HTTP 401', async () => {
    const { store, mock } = createTestStore();
    mock.onGet('/favorite').reply(401);
    const result = await store.dispatch(fetchFavoriteOffers());
    expect(result.type).toBe(fetchFavoriteOffers.rejected.type);
    expect(result.payload).toBe('401');
  });
});

describe('sendReview', () => {
  it('returns the server response', async () => {
    const { store, mock } = createTestStore();
    mock.onPost('/comments/flat', { comment: review.comment, rating: review.rating }).reply(201, review);

    const result = await store.dispatch(sendReview(submission));

    expect(result.type).toBe(sendReview.fulfilled.type);
    expect(result.payload).toEqual(review);
  });

  it('handles HTTP 500', async () => {
    const { store, mock } = createTestStore();
    mock.onPost('/comments/flat').reply(500);
    const result = await store.dispatch(sendReview(submission));
    expect(result.type).toBe(sendReview.rejected.type);
    expect(result).toHaveProperty('error.message', expect.stringContaining('500'));
  });
});

describe('changeFavoriteStatus', () => {
  it('returns the server response', async () => {
    const { store, mock } = createTestStore();
    mock.onPost('/favorite/flat/1').reply(200, saved);

    const result = await store.dispatch(changeFavoriteStatus(addFavorite));

    expect(result.type).toBe(changeFavoriteStatus.fulfilled.type);
    expect(result.payload).toEqual(saved);
  });

  it('handles HTTP 401', async () => {
    const { store, mock } = createTestStore();
    mock.onPost('/favorite/flat/1').reply(401);
    const result = await store.dispatch(changeFavoriteStatus(addFavorite));
    expect(result.type).toBe(changeFavoriteStatus.rejected.type);
    expect(result.payload).toBe('401');
  });
});

it('does not classify a server failure as a missing offer', async () => {
  const { store, mock } = createTestStore();
  mock.onGet('/offers/flat').reply(500);
  const result = await store.dispatch(fetchOffer(offer.id));
  expect(result.payload).toBe('Failed to load offer');
});

it('skips duplicate favorite requests during loading and after success', async () => {
  const { store, mock } = createTestStore();
  mock.onGet('/favorite').reply(200, [saved]);
  const first = store.dispatch(fetchFavoriteOffers());
  const concurrent = store.dispatch(fetchFavoriteOffers());
  await Promise.all([first, concurrent]);
  await store.dispatch(fetchFavoriteOffers());
  expect(mock.history.get).toHaveLength(1);
  expect(store.getState().offers.favoriteOffers).toEqual([saved]);
});

it('posts status zero to remove a favorite', async () => {
  const { store, mock } = createTestStore();
  mock.onPost('/favorite/flat/0').reply(200, offer);
  const result = await store.dispatch(changeFavoriteStatus({ offerId: offer.id, status: 0 }));
  expect(result.type).toBe(changeFavoriteStatus.fulfilled.type);
  expect(result.payload).toEqual(offer);
});
