import React, { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

interface MapViewUpdaterProps {
  coordinates: [number, number][];
}

/**
 * Helper component that interacts with the leaflet useMap hook to automatically adjust bounds
 * when a route is computed or changed. Fits the route coordinates comfortably inside the viewport.
 */
export function MapViewUpdater({ coordinates }: MapViewUpdaterProps) {
  const map = useMap();

  useEffect(() => {
    if (coordinates && coordinates.length > 0) {
      const bounds = L.latLngBounds(coordinates);
      map.fitBounds(bounds, {
        padding: [40, 40], // comfortable boundary padding around map edges
        animate: true,
        duration: 1.5 // smooth transitional panning animation
      });
    }
  }, [coordinates, map]);

  return null;
}
