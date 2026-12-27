import { describe, it, expect } from 'vitest';
import { userReducer } from './user-slice';
import { changeFavoriteStatus, checkAuth, fetchFavoriteOffers, login, logout, setAuthorizationStatus } from './action';
import { user, addFavorite } from '../test/fixtures';
import { AuthorizationStatus } from '../types/authorization';

describe('User reducer', () => {
  const credentials = { email: user.email, password: 'Example123' };
  const authorized = { authorizationStatus: AuthorizationStatus.Authorized, email: user.email };
  const guest = { authorizationStatus: AuthorizationStatus.NotAuthorized, email: null };

  it('starts with unknown authorization and no email', () => {
    expect(userReducer(undefined, { type: 'unknown' })).toEqual({
      authorizationStatus: AuthorizationStatus.Unknown, email: null,
    });
  });

  it('sets the requested authorization status', () => {
    expect(userReducer(undefined, setAuthorizationStatus(AuthorizationStatus.NotAuthorized))).toEqual(guest);
  });

  it.each([
    checkAuth.fulfilled(user, 'check', undefined),
    login.fulfilled(user, 'login', credentials),
  ])('stores the email on $type', (action) => {
    expect(userReducer(undefined, action)).toEqual(authorized);
  });

  it.each([
    checkAuth.rejected(null, 'check', undefined),
    login.rejected(null, 'login', credentials),
  ])('marks the visitor as a guest on $type', (action) => {
    expect(userReducer(undefined, action)).toEqual(guest);
  });

  it.each([
    fetchFavoriteOffers.rejected(null, 'list', undefined, '401'),
    changeFavoriteStatus.rejected(null, 'save', addFavorite, '401'),
  ])('clears the session on unauthorized $type', (action) => {
    expect(userReducer(authorized, action)).toEqual(guest);
  });

  it('keeps the session on a network failure', () => {
    expect(userReducer(authorized, fetchFavoriteOffers.rejected(null, 'list', undefined, 'offline'))).toEqual(authorized);
  });

  it('should reset user data on logout', () => {
    const initialState = {
      authorizationStatus: AuthorizationStatus.Authorized,
      email: 'test@example.com',
    };

    const result = userReducer(initialState, logout());

    expect(result).toEqual({
      authorizationStatus: AuthorizationStatus.NotAuthorized,
      email: null,
    });
  });
});
