import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from '../App';
import { checkAuth, fetchOffers, logout } from '../store/action';
import type { Offer } from '../types/offer';
import { user } from './fixtures';
import { createTestStore } from './store';

export function prepareApp(offers: Offer[] = [], authorized = false) {
  const { store, mock } = createTestStore();
  const visitor = userEvent.setup();
  store.dispatch(fetchOffers.fulfilled(offers, 'list', undefined));
  if (authorized) {
    store.dispatch(checkAuth.fulfilled(user, 'auth', undefined));
  } else {
    store.dispatch(logout());
  }

  function open(path = '/') {
    window.history.replaceState(null, '', path);
    return render(<Provider store={store}><App /></Provider>);
  }

  return { mock, store, visitor, open };
}
