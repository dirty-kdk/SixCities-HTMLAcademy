import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { URL_MARKER_CURRENT, URL_MARKER_DEFAULT } from '../components/map/const';
import { nearby, offer } from '../test/fixtures';
import { prepareApp } from '../test/open-app';
import { fetchOffers } from '../store/action';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('City search', () => {
  it('switches between a city with offers and an empty city', async () => {
    const { open, visitor } = prepareApp([offer]);
    open();
    await visitor.click(screen.getByRole('button', { name: 'Amsterdam' }));
    expect(screen.getByText(/in Amsterdam$/)).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveClass('page__main--index-empty');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    await visitor.click(screen.getByRole('button', { name: 'Paris' }));
    expect(screen.getByText(/1 place.*in Paris/)).toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveTextContent(offer.title);
  });

  it('orders cards by price, rating and original popularity', async () => {
    const third = { ...offer, id: 'house', title: 'Large house', price: 150, rating: 5 };
    const { open, visitor } = prepareApp([offer, { ...nearby, price: 70, rating: 4.5 }, third]);
    open();
    const cases = [
      ['Price: low to high', [nearby.title, offer.title, third.title]],
      ['Price: high to low', [third.title, offer.title, nearby.title]],
      ['Top rated first', [third.title, nearby.title, offer.title]],
      ['Popular', [offer.title, nearby.title, third.title]],
    ] as const;
    let current = 'Popular';
    for (const [option, titles] of cases) {
      await visitor.click(screen.getByRole('button', { name: current, expanded: false }));
      await visitor.click(screen.getByText(option));
      expect(screen.getByRole('button', { name: option, expanded: false })).toBeInTheDocument();
      expect(screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent)).toEqual(titles);
      current = option;
    }
  });

  it('opens the sort menu and selects an option with the keyboard', async () => {
    const { open, visitor } = prepareApp([offer, { ...nearby, price: 50 }]);
    open();
    screen.getByRole('button', { name: 'Popular' }).focus();
    await visitor.keyboard('{Enter}');
    screen.getByText('Price: low to high').focus();
    await visitor.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Price: low to high', expanded: false })).toBeInTheDocument();
    expect(screen.getAllByRole('article')[0]).toHaveTextContent(nearby.title);
  });

  it('highlights only the hovered marker and clears it on leave', async () => {
    const { open, visitor } = prepareApp([offer, nearby]);
    const { container } = open();
    const pins = () => Array.from(container.querySelectorAll('.leaflet-marker-icon'), (pin) => pin.getAttribute('src'));
    expect(pins()).toEqual([URL_MARKER_DEFAULT, URL_MARKER_DEFAULT]);
    const card = screen.getAllByRole('article')[1];
    await visitor.hover(card);
    expect(pins()).toEqual([URL_MARKER_DEFAULT, URL_MARKER_CURRENT]);
    await visitor.unhover(card);
    expect(pins()).toEqual([URL_MARKER_DEFAULT, URL_MARKER_DEFAULT]);
  });

  it('reports a loading failure instead of showing an empty city', async () => {
    const { open, store, mock } = prepareApp();
    mock.onGet('/offers').reply(500);
    void store.dispatch(fetchOffers());
    open();
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('500');
    expect(screen.queryByText('No places to stay available')).not.toBeInTheDocument();
  });
});
