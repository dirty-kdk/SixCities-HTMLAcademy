import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App';
import { checkAuth, logout } from './store/action';
import { nearby, offer, review, saved, user } from './test/fixtures';
import { createTestStore } from './test/store';

// App already contains BrowserRouter, so set the initial URL before rendering.
function openPage(path: string, { store }: ReturnType<typeof createTestStore>) {
  window.history.replaceState(null, '', path);
  render(<Provider store={store}><App /></Provider>);
}

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('Application routes', () => {
  it('opens the city list at the root', () => {
    openPage('/', createTestStore());
    expect(screen.getByRole('heading', { name: 'Cities' })).toBeInTheDocument();
    expect(screen.getByText(/in Paris$/)).toBeInTheDocument();
  });

  it('opens the sign-in page', () => {
    const context = createTestStore();
    context.store.dispatch(logout());
    openPage('/login', context);
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('waits for the initial session check on the private route', () => {
    openPage('/favorites', createTestStore());
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/favorites');
  });

  it('redirects guests to login without requesting favorites', async () => {
    const context = createTestStore();
    context.store.dispatch(logout());
    openPage('/favorites', context);
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
    expect(context.mock.history.get).toHaveLength(0);
  });

  it('shows saved properties to the authenticated user', async () => {
    const context = createTestStore();
    context.store.dispatch(checkAuth.fulfilled(user, 'auth', undefined));
    context.mock.onGet('/favorite').reply(200, [saved]);
    openPage('/favorites', context);
    expect(await screen.findByRole('heading', { name: 'Saved listing' })).toBeInTheDocument();
    expect(screen.getByText(saved.title)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/favorites');
  });

  it.each([true, false])('opens the requested offer with authorized=%s', async (authorized) => {
    const context = createTestStore();
    const { store, mock } = context;
    if (authorized) {
      store.dispatch(checkAuth.fulfilled(user, 'auth', undefined));
      mock.onGet('/favorite').reply(200, []);
    } else {
      store.dispatch(logout());
    }
    mock.onGet('/offers/flat').reply(200, offer);
    mock.onGet('/offers/flat/nearby').reply(200, [nearby]);
    mock.onGet('/comments/flat').reply(200, [review]);
    openPage('/offer/flat', context);
    expect(await screen.findByRole('heading', { name: offer.title })).toBeInTheDocument();
    expect(await screen.findByText(nearby.title)).toBeInTheDocument();
    expect(await screen.findByText(review.comment)).toBeInTheDocument();
    expect(Boolean(screen.queryByRole('textbox', { name: 'Your review' }))).toBe(authorized);
  });

  it('redirects to /404 when the requested offer does not exist', async () => {
    const context = createTestStore();
    context.mock.onGet('/offers/missing').reply(404);
    context.mock.onGet('/offers/missing/nearby').reply(200, []);
    context.mock.onGet('/comments/missing').reply(200, []);
    openPage('/offer/missing', context);
    expect(await screen.findByText('404 Error')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/404');
  });

  it.each(['/404', '/unknown-page'])('shows the missing page at %s', (path) => {
    openPage(path, createTestStore());
    expect(screen.getByText('404 Error')).toBeInTheDocument();
  });
});
