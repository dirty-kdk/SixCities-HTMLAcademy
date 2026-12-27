import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { CITIES } from '../const';
import { changeFavoriteStatus, checkAuth, fetchFavoriteOffers, logout, sendReview } from '../store/action';
import { addFavorite, nearby, offer, saved, submission, user } from '../test/fixtures';
import { createTestStore } from '../test/store';
import Spinner from './spinner/spinner';
import EmptyOffers from './empty-offers/empty-offers';
import CitiesList from './cities-list/cities-list';
import SortOptions from './sort-options/sort-options';
import Card from './Card/Card';
import OffersList from './OffersList/OffersList';
import FavoriteButton from './favorite-button/favorite-button';
import UserNavigation from './user-navigation/user-navigation';
import ReviewForm from './review-form/review-form';

function renderWithProviders(component: JSX.Element, store = createTestStore().store) {
  return render(<Provider store={store}><MemoryRouter>{component}</MemoryRouter></Provider>);
}

describe('Search controls', () => {
  it('announces loading', () => {
    render(<Spinner />);
    expect(screen.getByRole('status', { name: 'Loading offers' })).toBeInTheDocument();
  });

  it('names the selected city when no properties are available', () => {
    render(<EmptyOffers cityName="Hamburg" />);
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/in Hamburg$/)).toBeInTheDocument();
  });

  it('lists all cities and highlights the current one', () => {
    render(<CitiesList cities={CITIES} currentCity={CITIES[3]} onCityChange={vi.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Amsterdam' })).toHaveClass('tabs__item--active');
    expect(screen.getByRole('button', { name: 'Paris' })).not.toHaveClass('tabs__item--active');
  });

  it('shows the selected sort with a closed menu', () => {
    render(<SortOptions currentSort="Top rated first" onSortChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Top rated first', expanded: false })).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});

describe('Offer cards', () => {
  it('renders the correct offer, image, price and premium badge', () => {
    renderWithProviders(<Card offer={offer} onMouseEnter={vi.fn()} onMouseLeave={vi.fn()} />);
    expect(screen.getByText(offer.title)).toHaveAttribute('href', '/offer/flat');
    expect(screen.getByAltText(offer.title)).toHaveAttribute('src', offer.previewImage);
    expect(screen.getByText('€120')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('renders one card per offer and only marks premium offers', () => {
    renderWithProviders(<OffersList offers={[offer, nearby]} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByText(nearby.title)).toBeInTheDocument();
    expect(screen.getAllByText('Premium')).toHaveLength(1);
  });

  it('shows an inactive bookmark', () => {
    renderWithProviders(<FavoriteButton offerId={offer.id} isFavorite={false} />);
    expect(screen.getByRole('button', { name: 'Add to favorites', pressed: false })).toBeEnabled();
  });

  it('shows a saved property and disables the button during an update', () => {
    const { store } = createTestStore();
    store.dispatch(changeFavoriteStatus.pending('remove', { ...addFavorite, status: 0 }));
    renderWithProviders(<FavoriteButton offerId={offer.id} isFavorite variant="offer" />, store);
    expect(screen.getByRole('button', { name: 'Remove from favorites', pressed: true })).toBeDisabled();
  });
});

describe('User controls', () => {
  it('shows a login link for guests', () => {
    const { store } = createTestStore();
    store.dispatch(logout());
    renderWithProviders(<UserNavigation />, store);
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.queryByText('Sign out')).not.toBeInTheDocument();
  });

  it('shows the email, favorite count and logout button', () => {
    const { store } = createTestStore();
    store.dispatch(checkAuth.fulfilled(user, 'auth', undefined));
    store.dispatch(fetchFavoriteOffers.fulfilled([saved], 'list', undefined));
    renderWithProviders(<UserNavigation />, store);
    const profile = screen.getByRole('link');
    expect(profile).toHaveAttribute('href', '/favorites');
    expect(profile).toHaveTextContent(user.email);
    expect(profile).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it('locks the whole form while a review is being sent', () => {
    const { store } = createTestStore();
    store.dispatch(sendReview.pending('post', submission));
    renderWithProviders(<ReviewForm offerId={offer.id} />, store);
    expect(screen.getByRole('textbox')).toBeDisabled();
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled());
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('renders an empty review form with five ratings and disabled submit', () => {
    renderWithProviders(<ReviewForm offerId={offer.id} />);
    expect(screen.getByRole('textbox', { name: 'Your review' })).toHaveValue('');
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });
});
