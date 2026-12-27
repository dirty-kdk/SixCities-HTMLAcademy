import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { createTestStore } from '../test/store';
import LoginPage from './login-page';
import NotFoundPage from './not-found-page/not-found-page';
import MainEmptyPage from './main-empty-page';
import FavoritesEmptyPage from './favorites-empty-page';
import OfferNotLoggedPage from './offer-not-logged-page';

it('renders login fields and the submit button', () => {
  const { store } = createTestStore();
  render(<Provider store={store}><MemoryRouter><LoginPage /></MemoryRouter></Provider>);
  expect(screen.getByPlaceholderText('Email')).toHaveAttribute('type', 'email');
  expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'password');
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
});

it('links back home from the missing page', () => {
  render(<MemoryRouter><NotFoundPage /></MemoryRouter>);
  expect(screen.getByText('404 Error')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Вернуться в город' })).toHaveAttribute('href', '/');
});

it('renders the empty city page', () => {
  render(<MainEmptyPage />);
  expect(screen.getByText('No places to stay available')).toBeInTheDocument();
});

it('renders the empty saved properties page', () => {
  render(<FavoritesEmptyPage />);
  expect(screen.getByText('Nothing yet saved.')).toBeInTheDocument();
});

it('renders the guest offer template without a review form', () => {
  render(<OfferNotLoggedPage />);
  expect(screen.getByRole('heading', { name: /Beautiful & luxurious studio/ })).toBeInTheDocument();
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
});
