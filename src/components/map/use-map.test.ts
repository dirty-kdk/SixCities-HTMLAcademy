import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CITIES, type City } from '../../const';
import useMap from './use-map';

describe('useMap', () => {
  it('waits for a map container', () => {
    const ref = { current: null };
    const { result } = renderHook(() => useMap(ref, CITIES[0]));
    expect(result.current).toBeNull();
  });

  it('moves the same map between cities and removes it on unmount', () => {
    const ref = { current: document.createElement('section') };
    const { result, rerender, unmount } = renderHook((city: City) => useMap(ref, city), {
      initialProps: CITIES[0] as City,
    });
    const map = result.current;
    if (!map) {
      throw new Error('Leaflet map was not created');
    }
    expect(map.getContainer()).toBe(ref.current);
    expect(map.getCenter()).toMatchObject({ lat: 48.85661, lng: 2.351499 });
    expect(map.getZoom()).toBe(13);

    rerender(CITIES[3]);
    expect(result.current).toBe(map);
    expect(map.getCenter()).toMatchObject({ lat: 52.370216, lng: 4.895168 });

    const remove = vi.spyOn(map, 'remove');
    unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
