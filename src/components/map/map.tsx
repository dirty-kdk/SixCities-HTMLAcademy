import { memo, useEffect, useRef } from 'react';
import * as leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Offer } from '../../types/offer';
import { URL_MARKER_CURRENT, URL_MARKER_DEFAULT } from './const';
import useMap from './use-map';

type MapProps = {
  city: Offer['city'];
  offers: Offer[];
  activeOfferId: string | null;
  variant?: 'cities' | 'offer';
};

const defaultCustomIcon = leaflet.icon({
  iconUrl: URL_MARKER_DEFAULT,
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

const currentCustomIcon = leaflet.icon({
  iconUrl: URL_MARKER_CURRENT,
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

function Map({ city, offers, activeOfferId, variant = 'cities' }: MapProps): JSX.Element {
  const mapRef = useRef<HTMLElement>(null);
  const markersRef = useRef<Record<string, leaflet.Marker>>({});
  const map = useMap(mapRef, city);

  useEffect(() => {
    if (map === null) {
      return;
    }

    const markersLayer = leaflet.layerGroup().addTo(map);
    const markers: Record<string, leaflet.Marker> = {};

    offers.forEach((offer) => {
      markers[offer.id] = leaflet.marker(
        [offer.location.latitude, offer.location.longitude],
        {
          icon: defaultCustomIcon,
        }
      ).addTo(markersLayer);
    });
    markersRef.current = markers;
    if (variant === 'offer' && offers.length > 0) {
      map.fitBounds(offers.map(({ location }) => [location.latitude, location.longitude] as leaflet.LatLngTuple), {
        padding: [45, 45],
        maxZoom: city.location.zoom,
        animate: false,
      });
    }

    return () => {
      markersLayer.remove();
      markersRef.current = {};
    };
  }, [map, offers, variant, city.location.zoom]);

  useEffect(() => {
    Object.entries(markersRef.current).forEach(([offerId, marker]) => {
      marker.setIcon(offerId === activeOfferId ? currentCustomIcon : defaultCustomIcon);
    });
  }, [activeOfferId, map, offers, variant, city.location.zoom]);

  return <section className={`${variant}__map map`} ref={mapRef} />;
}

const MemoizedMap = memo(Map);

export default MemoizedMap;
