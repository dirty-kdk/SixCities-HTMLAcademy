import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { offer, saved, user } from '../test/fixtures';
import { prepareApp } from '../test/open-app';

afterEach(() => {
  localStorage.removeItem('six-cities-token');
  window.history.replaceState(null, '', '/');
});

describe('Account', () => {
  it('redirects signed-in users away from login', async () => {
    const { mock, open } = prepareApp([], true);
    mock.onGet('/favorite').reply(200, []);
    open('/login');
    expect(await screen.findByText(user.email)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it('opens the city shown on the login page', async () => {
    const { open, visitor } = prepareApp();
    open('/login');
    const link = screen.getByRole('link', { name: /^(Paris|Cologne|Brussels|Amsterdam|Hamburg|Dusseldorf)$/ });
    const city = link.textContent;
    await visitor.type(screen.getByPlaceholderText('Email'), 'a');
    expect(link).toHaveTextContent(city!);
    await visitor.click(link);
    expect(window.location.pathname).toBe('/');
    expect(screen.getByText(new RegExp(`in ${city}$`))).toBeInTheDocument();
  });

  it('signs in, opens favorites and signs out of the private page', async () => {
    const { visitor, mock, open } = prepareApp();
    mock.onPost('/login', { email: user.email, password: 'pass123' }).reply(200, user);
    mock.onGet('/favorite').reply(200, [saved]);
    open();
    await visitor.click(screen.getByRole('link', { name: 'Sign in' }));
    await visitor.type(screen.getByPlaceholderText('Email'), user.email);
    await visitor.type(screen.getByPlaceholderText('Password'), 'pass123');
    await visitor.click(screen.getByRole('button', { name: 'Sign in' }));
    await visitor.click(await screen.findByText(user.email));
    expect(localStorage.getItem('six-cities-token')).toBe(user.token);
    expect(await screen.findByText(saved.title)).toBeInTheDocument();
    expect(mock.history.get).toHaveLength(1);
    await visitor.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(window.location.pathname).toBe('/login');
    expect(localStorage.getItem('six-cities-token')).toBeNull();
    expect(screen.queryByText(saved.title)).not.toBeInTheDocument();
  });

  it('rejects whitespace locally and displays server validation errors on retry', async () => {
    const { visitor, mock, open } = prepareApp();
    mock.onPost('/login').reply(400, { message: 'Invalid credentials' });
    open('/login');
    await visitor.type(screen.getByPlaceholderText('Email'), user.email);
    const password = screen.getByPlaceholderText('Password');
    const submit = screen.getByRole('button', { name: 'Sign in' });
    await visitor.type(password, '   ');
    await visitor.click(submit);
    expect(screen.getByRole('alert')).toHaveTextContent('Password cannot contain only spaces.');
    expect(mock.history.post).toHaveLength(0);
    await visitor.clear(password);
    for (const value of ['invalid', '123456']) {
      await visitor.type(password, value);
      await visitor.click(submit);
      expect(screen.getByRole('alert')).toHaveTextContent('Latin letter and a number');
      expect(mock.history.post).toHaveLength(0);
      await visitor.clear(password);
    }
    await visitor.type(password, 'invalid1');
    await visitor.click(submit);
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
    expect(submit).toBeEnabled();
    expect(window.location.pathname).toBe('/login');
  });
});

describe('Favorites', () => {
  it('redirects guests without sending a bookmark request', async () => {
    const { visitor, mock, open } = prepareApp([offer]);
    open();
    await visitor.click(screen.getByRole('button', { name: 'Add to favorites' }));
    expect(window.location.pathname).toBe('/login');
    expect(mock.history.post).toHaveLength(0);
  });

  it('adds a card, updates the counter and removes it from the saved list', async () => {
    const { visitor, mock, open } = prepareApp([offer], true);
    mock.onGet('/favorite').reply(200, []);
    mock.onPost('/favorite/flat/1').reply(200, saved);
    mock.onPost('/favorite/flat/0').reply(200, offer);
    open();
    await visitor.click(screen.getByRole('button', { name: 'Add to favorites' }));
    expect(await screen.findByRole('button', { name: 'Remove from favorites', pressed: true })).toBeEnabled();
    expect(screen.getByRole('link', { name: /guest@example/ })).toHaveTextContent('1');
    await visitor.click(screen.getByText(user.email));
    expect(screen.getByText('Saved listing')).toBeInTheDocument();
    await visitor.click(screen.getByRole('button', { name: 'Remove from favorites' }));
    expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /guest@example/ })).toHaveTextContent('0');
    expect(mock.history.post).toHaveLength(2);
  });

  it('leaves the button available after a failure and redirects on an expired session', async () => {
    const { visitor, mock, open } = prepareApp([offer], true);
    mock.onGet('/favorite').reply(200, []);
    mock.onPost('/favorite/flat/1').replyOnce(500);
    mock.onPost('/favorite/flat/1').replyOnce(401);
    open();
    await visitor.click(screen.getByRole('button', { name: 'Add to favorites' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update favorites');
    const retry = screen.getByRole('button', { name: 'Add to favorites', pressed: false });
    expect(retry).toBeEnabled();
    await visitor.click(retry);
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('shows an error when the saved list cannot be loaded', async () => {
    const { mock, open } = prepareApp([], true);
    mock.onGet('/favorite').reply(500);
    open('/favorites');
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('500');
  });
});
