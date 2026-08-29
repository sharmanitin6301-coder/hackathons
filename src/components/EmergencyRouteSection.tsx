import React, { useState } from 'react';
import { useRoute, EmergencyType } from '../context/RouteContext';
import { useTraffic } from '../context/TrafficContext';
import { calculateRoute } from '../services/routingService';

export function EmergencyRouteSection() {
  const { 
    route, setRoute, 
    isLoading, setIsLoading, 
    error, setError,
    startCoords, setStartCoords,
    startName, setStartName,
    destCoords, setDestCoords,
    destName, setDestName,
    emergencyType, setEmergencyType,
    selectionMode, setSelectionMode,
    hazardAlerts, setHazardAlerts
  } = useRoute();

  const { incidents } = useTraffic();

  // Local state to handle coordinate text queries
  const [startInput, setStartInput] = useState<string>(startName);
  const [destInput, setDestInput] = useState<string>(destName);

  // Local state for browser geolocation telemetry
  const [geoStatus, setGeoStatus] = useState<'idle' | 'detecting' | 'success' | 'error'>('idle');
  const [geoError, setGeoError] = useState<string | null>(null);

  // Sync inputs with context updates (e.g. from map clicks)
  React.useEffect(() => {
    setStartInput(startName);
  }, [startName]);

  React.useEffect(() => {
    setDestInput(destName);
  }, [destName]);

  /**
   * Browser Geolocation API Handler. 
   * Triggers a singular request for high-accuracy coordinates.
   */
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('error');
      setGeoError("Your web browser does not support geolocation queries.");
      setError("Browser Geolocation unavailable.");
      return;
    }

    setGeoStatus('detecting');
    setGeoError(null);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));

        setStartCoords([lat, lng]);
        setStartName(`My Location [${lat}, ${lng}]`);
        setGeoStatus('success');
      },
      (geoErr) => {
        console.warn("User GPS permission failed or timed out:", geoErr);
        setGeoStatus('error');
        
        let message = "Failed to detect your GPS position.";
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          message = "GPS Permission Denied. Please enable browser location permissions.";
        } else if (geoErr.code === geoErr.POSITION_UNAVAILABLE) {
          message = "Location Unavailable. Low GPS signal or poor reception.";
        } else if (geoErr.code === geoErr.TIMEOUT) {
          message = "Location Request Timed Out. Please retry.";
        }
        
        setGeoError(message);
        setError(message);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000, // 10 second timeout threshold
        maximumAge: 0
      }
    );
  };

  /**
   * Scans OSRM route polyline coordinates against any active traffic blockages
   * and hazards nearby to map priority warnings.
   */
  const scanRouteHazards = (coordinates: [number, number][]) => {
    const hazards: string[] = [];
    const thresholdKm = 0.5; // check bounds within 500 meters

    // Approximate lat/lng distance calculation
    const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const p = 0.017453292519943295; // Math.PI / 180
      const c = Math.cos;
      const a = 0.5 - c((lat2 - lat1) * p)/2 + 
              c(lat1 * p) * c(lat2 * p) * 
              (1 - c((lon2 - lon1) * p))/2;
      return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
    };

    incidents.forEach((inc) => {
      let isNearRoute = false;
      for (let i = 0; i < coordinates.length; i++) {
        const dist = getDistance(coordinates[i][0], coordinates[i][1], inc.coordinate[0], inc.coordinate[1]);
        if (dist <= thresholdKm) {
          isNearRoute = true;
          break;
        }
      }

      if (isNearRoute) {
        hazards.push(`${inc.locationName}: ${inc.description} (${inc.severity.toUpperCase()} hazard)`);
      }
    });

    return hazards;
  };

  const handleCalculateRoute = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let finalStart = startCoords;
      let finalDest = destCoords;

      const parseCoordinates = (inputStr: string): [number, number] | null => {
        const regex = /\[?\s*([0-9.-]+)\s*,\s*([0-9.-]+)\s*\]?/;
        const match = inputStr.match(regex);
        if (match) {
          const lat = parseFloat(match[1]);
          const lng = parseFloat(match[2]);
          if (!isNaN(lat) && !isNaN(lng)) {
            return [lat, lng];
          }
        }
        return null;
      };

      const parsedStart = parseCoordinates(startInput);
      if (parsedStart) {
        finalStart = parsedStart;
        setStartCoords(parsedStart);
        setStartName(startInput);
      } else {
        setStartName(startInput);
      }

      const parsedDest = parseCoordinates(destInput);
      if (parsedDest) {
        finalDest = parsedDest;
        setDestCoords(parsedDest);
        setDestName(destInput);
      } else {
        setDestName(destInput);
      }

      const details = await calculateRoute(finalStart, finalDest, startInput, destInput);
      
      const activeHazards = scanRouteHazards(details.coordinates);
      setHazardAlerts(activeHazards);

      setRoute(details);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred while calculating the route.");
      setRoute(null);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSelectOnMap = (mode: 'start' | 'dest') => {
    if (selectionMode === mode) {
      setSelectionMode('none');
    } else {
      setSelectionMode(mode);
    }
  };

  // Card items configurations for the visual type selector
  const emergencyCards: { type: EmergencyType; emoji: string; label: string; activeStyle: string; iconBg: string }[] = [
    {
      type: 'ambulance',
      emoji: '🚑',
      label: 'Ambulance',
      activeStyle: 'border-[#FF3B30] bg-[#1A0707] text-[#FF3B30] shadow-[#FF3B30]/5',
      iconBg: 'bg-[#FF3B30]/10 text-[#FF3B30]'
    },
    {
      type: 'police',
      emoji: '🚓',
      label: 'Police Security',
      activeStyle: 'border-[#007AFF] bg-[#07162C] text-[#007AFF] shadow-[#007AFF]/5',
      iconBg: 'bg-[#007AFF]/10 text-[#007AFF]'
    },
    {
      type: 'fire',
      emoji: '🚒',
      label: 'Fire & Rescue',
      activeStyle: 'border-[#FF9500] bg-[#1A0F00] text-[#FF9500] shadow-[#FF9500]/5',
      iconBg: 'bg-[#FF9500]/10 text-[#FF9500]'
    },
    {
      type: 'other',
      emoji: '🆘',
      label: 'Local Emergency',
      activeStyle: 'border-[#AF52DE] bg-[#110722] text-[#AF52DE] shadow-[#AF52DE]/5',
      iconBg: 'bg-[#AF52DE]/10 text-[#AF52DE]'
    }
  ];

  const getGeoButtonLabel = () => {
    switch (geoStatus) {
      case 'detecting': return '📡 Detecting location...';
      case 'success': return '✓ Current location detected';
      case 'error': return '⚠️ Detection failed';
      default: return '📍 Use My Current Location';
    }
  };

  const getGeoButtonClass = () => {
    const base = "text-[10px] font-bold px-3 py-1.5 rounded-lg border font-mono-technical transition-all duration-200 active:scale-95 shadow-sm ";
    switch (geoStatus) {
      case 'detecting': return base + "bg-[#1A0F00] border-[#FF9500]/25 text-[#FF9500] animate-pulse";
      case 'success': return base + "bg-[#051A0B] border-[#34C759]/25 text-[#34C759]";
      case 'error': return base + "bg-[#1A0707] border-[#FF3B30]/25 text-[#FF3B30]";
      default: return base + "bg-[#111111] border-[#1A1A1A] text-[#8E8E93] hover:text-white hover:border-[#3A3A3C]";
    }
  };

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-[12px] overflow-hidden shadow-md flex flex-col hover:border-[#1A1A1A]/80 transition-all duration-300">
      
      {/* Panel Title Header */}
      <div className="p-4 px-5 border-b border-[#1A1A1A] flex items-center justify-between bg-[#0A0A0A]">
        <div className="flex items-center gap-2.5">
          <div className="text-[#34C759] bg-[#051A0B] p-1.5 rounded border border-[#34C759]/10 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 11l18-8-8 18-2-8-8-2z" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <h2 className="font-display font-semibold text-[#F5F5F7] text-base leading-none">Dispatcher Pipeline</h2>
        </div>
        <span className="text-[9px] font-mono-technical font-bold text-[#8E8E93] tracking-wider uppercase bg-[#111111] px-2 py-1 rounded border border-[#1A1A1A]">
          P1 Corridor Active
        </span>
      </div>

      {/* Main Form Fields Container */}
      <div className="p-5 flex flex-col gap-6 flex-1 relative bg-[#0A0A0A]">
        
        {/* Sequence Guidance Instruction Line */}
        <div className="text-[10px] font-bold text-[#515154] tracking-wider uppercase font-mono-technical flex items-center justify-between border-b border-[#1A1A1A]/80 pb-2.5">
          <span>Operational Sequence:</span>
          <span className="text-[#8E8E93]">Type ➔ Start ➔ Destination ➔ Solve</span>
        </div>

        {/* STEP 1: Select Service Class (Beautiful Card Grid) */}
        <div className="space-y-2.5">
          <label className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider block font-mono-technical">
            01 • Select Emergency Class
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {emergencyCards.map((card) => {
              const isActive = emergencyType === card.type;
              return (
                <button
                  key={card.type}
                  onClick={() => setEmergencyType(card.type)}
                  className={`border rounded-lg p-3 flex flex-col items-center justify-center text-center gap-2 transition-all duration-300 shadow-sm active:scale-95 ${
                    isActive 
                      ? card.activeStyle + ' border-2 font-bold ring-1 ring-white/5' 
                      : 'border-[#1A1A1A] bg-[#111111]/40 hover:bg-[#111111]/80 hover:border-[#1A1A1A] text-[#8E8E93]'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${isActive ? card.iconBg : 'bg-[#111111] text-[#8E8E93]'}`}>
                    {card.emoji}
                  </div>
                  <span className="text-[11px] font-medium uppercase tracking-wide leading-none">{card.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs and Coordinates Segment */}
        <div className="flex flex-col gap-5 relative">
          
          {/* Vertical Timeline dashed line connector */}
          <div className="absolute left-[13px] top-[14px] bottom-[20px] w-[1px] border-l border-dashed border-[#1A1A1A] z-0"></div>

          {/* STEP 2: Configure Origin */}
          <div className="flex gap-4 items-start relative z-10">
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center text-[10px] font-bold font-mono-technical shrink-0 transition-colors ${
              selectionMode === 'start' 
                ? 'bg-[#FF3B30] text-white border-transparent animate-pulse' 
                : 'bg-[#111111] border-[#1A1A1A] text-[#8E8E93]'
            }`}>
              02
            </div>
            <div className="flex-1 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider block font-mono-technical">
                  Specify Origin Terminal
                </span>
                
                <div className="flex gap-1.5">
                  <button 
                    onClick={() => toggleSelectOnMap('start')}
                    className={`text-[9px] font-bold px-2 py-0.5 rounded font-mono-technical transition-all duration-200 border ${
                      selectionMode === 'start' 
                        ? 'bg-[#FF3B30] border-transparent text-white' 
                        : 'bg-[#111111] border-[#1A1A1A] text-[#8E8E93] hover:text-white'
                    }`}
                  >
                    {selectionMode === 'start' ? 'Tapping map...' : '🗺️ Map Click'}
                  </button>
                </div>
              </div>

              {/* High prominence GPS Trigger button */}
              <button
                type="button"
                onClick={handleGetCurrentLocation}
                disabled={geoStatus === 'detecting'}
                className={getGeoButtonClass()}
              >
                {getGeoButtonLabel()}
              </button>

              <input
                type="text"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                placeholder="India Gate or coordinate [lat, lng]"
                className={`bg-[#111111] border focus:outline-none rounded-lg p-2.5 px-3 text-xs font-semibold text-[#F5F5F7] w-full transition-all ${
                  selectionMode === 'start'
                    ? 'border-[#FF3B30] ring-1 ring-[#FF3B30]/10'
                    : 'border-[#1A1A1A] focus:border-[#34C759]/50'
                }`}
              />
            </div>
          </div>

          {/* STEP 3: Configure Destination */}
          <div className="flex gap-4 items-start relative z-10">
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center text-[10px] font-bold font-mono-technical shrink-0 transition-colors ${
              selectionMode === 'dest' 
                ? 'bg-[#FF3B30] text-white border-transparent animate-pulse' 
                : 'bg-[#111111] border-[#1A1A1A] text-[#8E8E93]'
            }`}>
              03
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider block font-mono-technical">
                  Specify Target Terminal
                </span>
                <button 
                  onClick={() => toggleSelectOnMap('dest')}
                  className={`text-[9px] font-bold px-2 py-0.5 rounded font-mono-technical transition-all duration-200 border ${
                    selectionMode === 'dest' 
                      ? 'bg-[#FF3B30] border-transparent text-white' 
                      : 'bg-[#111111] border-[#1A1A1A] text-[#8E8E93] hover:text-white'
                  }`}
                >
                  {selectionMode === 'dest' ? 'Tapping map...' : '🗺️ Map Click'}
                </button>
              </div>
              <input
                type="text"
                value={destInput}
                onChange={(e) => setDestInput(e.target.value)}
                placeholder="AIIMS Delhi or coordinate [lat, lng]"
                className={`bg-[#111111] border focus:outline-none rounded-lg p-2.5 px-3 text-xs font-semibold text-[#F5F5F7] w-full transition-all ${
                  selectionMode === 'dest'
                    ? 'border-[#FF3B30] ring-1 ring-[#FF3B30]/10'
                    : 'border-[#1A1A1A] focus:border-[#34C759]/50'
                }`}
              />
            </div>
          </div>

          {/* STEP 4: Trigger Route Optimization */}
          <div className="flex gap-4 items-start relative z-10">
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center text-[10px] font-bold font-mono-technical shrink-0 transition-all ${
              route ? 'bg-[#34C759] border-transparent text-white' : 'bg-[#111111] border-[#1A1A1A] text-[#8E8E93]'
            }`}>
              {route ? '✓' : '04'}
            </div>
            <div className="flex-1 space-y-2">
              <span className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider block font-mono-technical">
                Optimize Transit Path
              </span>
              <button
                onClick={handleCalculateRoute}
                disabled={isLoading}
                className={`w-full py-3 px-5 rounded-lg font-display font-semibold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2.5 shadow-md active:scale-[0.98] ${
                  isLoading 
                    ? 'bg-[#111111] text-[#8E8E93] cursor-not-allowed border border-[#1A1A1A]' 
                    : 'bg-[#34C759] hover:bg-[#2fb150] text-white hover:shadow-[#34C759]/10'
                }`}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    SOLVING PATH...
                  </>
                ) : (
                  <>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 11l18-8-8 18-2-8-8-2z" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    FIND FASTEST SAFE ROUTE
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

        {/* STEP 5: Dynamic Route Details Output and Hazards warning log board */}
        {route && (
          <div className="bg-[#111111] border border-[#1A1A1A] rounded-lg p-4 flex flex-col gap-3.5 animate-fadeIn mt-2 border-l-[3px] border-l-[#34C759] relative z-10">
            <div className="absolute -top-2 left-4 px-2 bg-[#111111] border border-[#1A1A1A] text-[8px] font-bold text-[#34C759] font-mono-technical rounded uppercase">
              05 • Dynamic telemetry
            </div>
            
            <div className="grid grid-cols-2 gap-3 border-b border-[#1A1A1A] pb-3 pt-1">
              <div>
                <span className="text-[9px] font-semibold text-[#8E8E93] uppercase tracking-wider block font-mono-technical">Estimated Distance</span>
                <span className="text-base font-bold text-[#F5F5F7] flex items-center gap-1.5 mt-1 font-mono-technical">
                  <span className="text-[#34C759]">⚡</span> {route.distanceKm} km
                </span>
              </div>
              <div>
                <span className="text-[9px] font-semibold text-[#8E8E93] uppercase tracking-wider block font-mono-technical">Transit Duration</span>
                <span className="text-base font-bold text-[#F5F5F7] flex items-center gap-1.5 mt-1 font-mono-technical">
                  <span className="text-[#34C759]">⏱</span> {route.durationMins} mins
                </span>
              </div>
            </div>

            {/* Active Hazard Warnings block */}
            {hazardAlerts.length > 0 ? (
              <div className="space-y-1.5">
                <span className="text-[9px] font-bold text-[#FF3B30] uppercase tracking-wider block font-mono-technical">
                  ⚠️ ACTIVE PATH HAZARDS ({hazardAlerts.length})
                </span>
                <div className="max-h-[80px] overflow-y-auto pr-1 space-y-1">
                  {hazardAlerts.map((hazard, index) => (
                    <div key={index} className="text-[10px] leading-relaxed text-[#FF8A96] bg-[#1A0707] p-1.5 rounded border border-[#FF3B30]/15">
                      {hazard}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-[11px] leading-relaxed text-[#8E8E93]">
                <span className="text-[#34C759] font-semibold">Corridor Secured:</span> No critical road blocks or major incidents intersecting path coordinates.
              </div>
            )}
          </div>
        )}

        {/* Error message logging */}
        {error && (
          <div className="bg-[#1A0707] border border-[#FF3B30]/20 rounded-lg p-3 text-xs text-[#FF3B30] flex gap-2.5 items-start mt-2">
            <div className="space-y-1">
              <span className="font-bold uppercase tracking-wider block text-[10px] font-mono-technical">Route Calculation Error</span>
              <p className="leading-relaxed text-white/95">{error}</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
export default EmergencyRouteSection;
