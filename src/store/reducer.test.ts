import { expect, it } from 'vitest';
import { reducer } from './reducer';
import { checkAuth, fetchFavoriteOffers, logout } from './action';
import { saved, user } from '../test/fixtures';
import { AuthorizationStatus } from '../types/authorization';

it('initializes both domains and ignores unrelated actions', () => {
  const state = reducer(undefined, { type: 'init' });
  expect(state.offers.city.name).toBe('Paris');
  expect(state.user.authorizationStatus).toBe(AuthorizationStatus.Unknown);
  expect(reducer(state, { type: 'unknown' })).toBe(state);
});

it('clears both the profile and favorites on logout', () => {
  const session = reducer(undefined, checkAuth.fulfilled(user, 'auth', undefined));
  const state = reducer(session, fetchFavoriteOffers.fulfilled([saved], 'list', undefined));
  const result = reducer(state, logout());
  expect(result.user).toEqual({ email: null, authorizationStatus: AuthorizationStatus.NotAuthorized });
  expect(result.offers.favoriteOffers).toEqual([]);
  expect(state.offers.favoriteOffers).toEqual([saved]);
});
