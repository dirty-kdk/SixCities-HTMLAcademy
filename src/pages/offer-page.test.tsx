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
