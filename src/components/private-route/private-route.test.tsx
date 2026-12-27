import { act, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { checkAuth, logout } from '../../store/action';
import { user } from '../../test/fixtures';
import { createTestStore } from '../../test/store';
import PrivateRoute from './private-route';

function openPrivateRoute() {
  const { store } = createTestStore();
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/favorites']}>
        <Routes>
          <Route path="/favorites" element={<PrivateRoute><h1>Protected content</h1></PrivateRoute>} />
          <Route path="/login" element={<h1>Login</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return store;
}

describe('PrivateRoute', () => {
  it('hides private content until the session check succeeds', () => {
    const store = openPrivateRoute();
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    act(() => {
      store.dispatch(checkAuth.fulfilled(user, 'auth', undefined));
    });
    expect(screen.getByRole('heading')).toHaveTextContent('Protected content');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('redirects to login when the session check fails', () => {
    const store = openPrivateRoute();
    act(() => {
      store.dispatch(logout());
    });
    expect(screen.getByRole('heading')).toHaveTextContent('Login');
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
  });
});
