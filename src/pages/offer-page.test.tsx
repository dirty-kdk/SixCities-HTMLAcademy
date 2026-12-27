import { screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { nearby, offer, review, saved } from '../test/fixtures';
import { prepareApp } from '../test/open-app';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

function prepareOffer(authorized = false) {
  const app = prepareApp([offer], authorized);
  app.mock.onGet('/favorite').reply(200, []);
  app.mock.onGet('/offers/flat').reply(200, offer);
  app.mock.onGet('/offers/flat/nearby').reply(200, [nearby]);
  app.mock.onGet('/comments/flat').reply(200, []);
  return app;
}

it('limits the gallery, neighbors and reviews while keeping the total and average', async () => {
  const { mock, open } = prepareApp();
  const images = Array.from({ length: 8 }, (_, i) => `/image-${i}.jpg`);
  const neighbors = Array.from({ length: 5 }, (_, i) => ({ ...nearby, id: `loft-${i}` }));
  const reviews = Array.from({ length: 12 }, (_, i) => ({
    ...review, id: String(i), comment: `Comment ${i}`, date: new Date(2025, 0, i + 1).toISOString(),
  }));
  mock.onGet('/offers/flat').reply(200, { ...offer, images, rating: 4.5 });
  mock.onGet('/offers/flat/nearby').reply(200, neighbors);
  mock.onGet('/comments/flat').reply(200, reviews);
  const { container } = open('/offer/flat');
  await screen.findByText('Comment 11');
  expect(screen.getAllByAltText(offer.title)).toHaveLength(6);
  expect(screen.getByText('Apartment')).toBeInTheDocument();
  expect(screen.getByText('4.5')).toBeInTheDocument();
  expect(container.querySelector('.offer__stars span')).toHaveStyle({ width: '100%' });
  expect(container.querySelector('.offer__avatar-wrapper--pro')).toBeNull();
  expect(screen.getAllByRole('article')).toHaveLength(3);
  expect(container.querySelectorAll('.offer__map .leaflet-marker-icon')).toHaveLength(4);
  expect(container.querySelectorAll('.offer__map img[src="/img/pin-active.svg"]')).toHaveLength(1);
  expect(screen.getByText('12')).toBeInTheDocument();
  expect(screen.getAllByText(/^Comment /).map((item) => item.textContent))
    .toEqual(reviews.slice(-10).reverse().map((item) => item.comment));
});

it('shows failures for related data without hiding the offer', async () => {
  const { mock, open } = prepareApp();
  mock.onGet('/offers/flat').reply(200, offer);
  mock.onGet('/offers/flat/nearby').reply(500);
  mock.onGet('/comments/flat').reply(500);
  open('/offer/flat');
  expect(await screen.findByRole('heading', { name: offer.title })).toBeInTheDocument();
  expect(await screen.findByText('Unable to load reviews.')).toBeInTheDocument();
  expect(await screen.findByText('Unable to load nearby offers.')).toBeInTheDocument();
});

it('opens an offer from a card and loads the next offer through a nearby link', async () => {
  const { mock, visitor, open } = prepareOffer();
  mock.onGet('/offers/loft').reply(200, nearby);
  mock.onGet('/offers/loft/nearby').reply(200, []);
  mock.onGet('/comments/loft').reply(200, [review]);
  open();
  await visitor.click(screen.getByText(offer.title));
  expect(window.location.pathname).toBe('/offer/flat');
  await visitor.click(await screen.findByText(nearby.title));
  expect(window.location.pathname).toBe('/offer/loft');
  expect(await screen.findByText(review.comment)).toBeInTheDocument();
  expect(screen.queryByText(offer.title)).not.toBeInTheDocument();
});

it('saves the open offer using its detail button', async () => {
  const { mock, visitor, open } = prepareOffer(true);
  mock.onPost('/favorite/flat/1').reply(200, saved);
  open('/offer/flat');
  const heading = await screen.findByRole('heading', { name: offer.title });
  const details = within(heading.closest('section')!);
  await visitor.click(details.getByRole('button', { name: 'Add to favorites' }));
  expect(await details.findByRole('button', { name: 'Remove from favorites', pressed: true })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Add to favorites', pressed: false })).toBeEnabled();
});

it('validates the rating and trimmed length, publishes the review and resets both fields', async () => {
  const { mock, visitor, open } = prepareOffer(true);
  mock.onPost('/comments/flat', { comment: review.comment, rating: 5 }).reply(201, review);
  open('/offer/flat');
  const field = await screen.findByRole('textbox', { name: 'Your review' });
  const submit = screen.getByRole('button', { name: 'Submit' });
  await visitor.type(field, `  ${review.comment}`);
  expect(submit).toBeDisabled();
  await visitor.click(screen.getByTitle('perfect'));
  expect(submit).toBeEnabled();
  await visitor.clear(field);
  await visitor.type(field, `  ${review.comment.slice(0, 49)}`);
  expect(submit).toBeDisabled();
  await visitor.type(field, review.comment.slice(49));
  expect(submit).toBeEnabled();
  await visitor.click(submit);
  expect(await screen.findByText(review.comment)).toBeInTheDocument();
  expect(field).toHaveValue('');
  expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
  expect(submit).toBeDisabled();
});

it('keeps the review draft after a failed request and allows retrying', async () => {
  const { mock, visitor, open } = prepareOffer(true);
  mock.onPost('/comments/flat').replyOnce(500);
  mock.onPost('/comments/flat').replyOnce(201, review);
  open('/offer/flat');
  const field = await screen.findByRole('textbox', { name: 'Your review' });
  await visitor.type(field, review.comment);
  await visitor.click(screen.getByTitle('perfect'));
  const submit = screen.getByRole('button', { name: 'Submit' });
  await visitor.click(submit);
  expect(await screen.findByRole('alert')).toHaveTextContent('500');
  expect(field).toHaveValue(review.comment);
  expect(screen.getByRole('radio', { checked: true })).toHaveAttribute('value', '5');
  await visitor.click(submit);
  expect(await screen.findByText(review.comment)).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('distinguishes a server error from a missing offer', async () => {
  const { mock, open } = prepareApp();
  mock.onGet('/offers/flat').reply(500);
  mock.onGet('/offers/flat/nearby').reply(200, []);
  mock.onGet('/comments/flat').reply(200, []);
  open('/offer/flat');
  expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load offer');
  expect(window.location.pathname).toBe('/offer/flat');
});

it('returns home from the missing page', async () => {
  const { visitor, open } = prepareApp();
  open('/404');
  await visitor.click(screen.getByRole('link'));
  expect(window.location.pathname).toBe('/');
  expect(screen.getByRole('heading', { name: 'Cities' })).toBeInTheDocument();
});
