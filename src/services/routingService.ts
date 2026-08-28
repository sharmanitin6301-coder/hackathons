export interface RouteDetails {
  coordinates: [number, number][];
  distanceKm: number;
  durationMins: number;
  startLabel: string;
  endLabel: string;
}

/**
 * Service to communicate with the OSRM (Open Source Routing Machine) public API.
 * This public API allows free routing on OpenStreetMap road networks and requires NO API keys.
 * OSRM demo server is suitable for development/prototyping, but should be replaced with a private
 * hosted OSRM server, GraphHopper, or ORS for production volumes.
 */
export async function calculateRoute(
  start: [number, number],
  end: [number, number],
  startLabel: string = "Start Location",
  endLabel: string = "Destination"
): Promise<RouteDetails> {
  // Format: coordinates={lng},{lat};{lng},{lat}
  const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`OSRM routing server responded with status: ${response.status}`);
    }

    const data = await response.json();

    if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
      throw new Error("No driving route could be calculated between the selected points.");
    }

    const route = data.routes[0];
    
    // OSRM coordinates are returned as [lng, lat]. Let's map them back to [lat, lng] for Leaflet
    const polylineCoordinates: [number, number][] = route.geometry.coordinates.map(
      (coord: [number, number]) => [coord[1], coord[0]] as [number, number]
    );

    const distanceKm = Number((route.distance / 1000).toFixed(2)); // convert meters to km
    const durationMins = Number((route.duration / 60).toFixed(1)); // convert seconds to minutes

    return {
      coordinates: polylineCoordinates,
      distanceKm,
      durationMins,
      startLabel,
      endLabel
    };
  } catch (error) {
    console.error("Routing calculation failed:", error);
    throw new Error(
      error instanceof Error 
        ? error.message 
        : "Failed to connect to the routing server. Please check your network connection."
    );
  }
}
