import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { nearby, offer } from '../../test/fixtures';
import { URL_MARKER_CURRENT } from './const';
import Map from './map';

it('replaces markers when the offer list changes and removes obsolete pins', () => {
  const { container, rerender } = render(
    <Map city={offer.city} offers={[offer, nearby]} activeOfferId={null} />
  );
  expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(2);

  rerender(<Map city={offer.city} offers={[nearby]} activeOfferId={nearby.id} />);
  expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(1);
  expect(container.querySelector('.leaflet-marker-icon')).toHaveAttribute('src', URL_MARKER_CURRENT);

  rerender(<Map city={offer.city} offers={[]} activeOfferId={null} />);
  expect(container.querySelector('.leaflet-marker-icon')).not.toBeInTheDocument();
});
