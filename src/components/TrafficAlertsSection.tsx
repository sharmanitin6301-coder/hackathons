import React, { useState, useMemo } from 'react';
import { useTraffic } from '../context/TrafficContext';
import { useRoute } from '../context/RouteContext';
import { SeverityBadge } from './SeverityBadge';

export function TrafficAlertsSection() {
  const { 
    incidents, 
    isLoading, 
    isSimulated, 
    error, 
    lastUpdated, 
    nextRefreshSeconds, 
    refreshTraffic 
  } = useTraffic();

  const { route, startCoords } = useRoute();

  // Active view tab state ('route' = specific path hazards, 'area' = general nearby Delhi alerts)
  const [activeTab, setActiveTab] = useState<'route' | 'area'>('route');

  const getIncidentEmoji = (type: string) => {
    const emojiMap: Record<string, string> = {
      closure: '🚧',
      accident: '💥',
      construction: '🏗️',
      protest: '📢',
      event: '🎪',
      waterlogging: '💧',
      fire: '🔥',
      police: '👮',
      breakdown: '⚙️'
    };
    return emojiMap[type] || '⚠️';
  };

  /**
   * Helper function utilizing the Haversine formula to compute distance (in km)
   * between two latitude-longitude coordinates.
   */
  const getHaversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const p = 0.017453292519943295; // Math.PI / 180
    const c = Math.cos;
    const a = 0.5 - c((lat2 - lat1) * p)/2 + 
            c(lat1 * p) * c(lat2 * p) * 
            (1 - c((lon2 - lon1) * p))/2;
    return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
  };

  /**
   * Evaluates the proximity of an incident to any coordinate node of our solved route path.
   * Returns the minimum distance (in km) between the incident and the route corridor.
   */
  const getMinDistanceToRoute = (incCoords: [number, number], routeCoords: [number, number][]): number => {
    let minDistance = Infinity;
    for (let i = 0; i < routeCoords.length; i++) {
      const dist = getHaversineDistance(routeCoords[i][0], routeCoords[i][1], incCoords[0], incCoords[1]);
      if (dist < minDistance) {
        minDistance = dist;
      }
    }
    return minDistance;
  };

  // Group and sort incidents deterministically based on active coordinates
  const { routeHazards, areaIncidents } = useMemo(() => {
    const hazards: typeof incidents = [];
    const generalNearby: typeof incidents = [];

    const hasActiveRoute = route && route.coordinates && route.coordinates.length > 0;

    incidents.forEach((inc) => {
      // 1. Calculate distance to user's selected START/ORIGIN coordinate
      const distToStart = getHaversineDistance(startCoords[0], startCoords[1], inc.coordinate[0], inc.coordinate[1]);
      
      // 2. Calculate distance to calculated route path (if computed)
      const distToRoute = hasActiveRoute 
        ? getMinDistanceToRoute(inc.coordinate, route.coordinates)
        : distToStart; // Fallback to start location distance

      // 3. Categorize deterministically based on proximity thresholds:
      // - Route Hazard: Intersects or is very close (<= 500 meters) to the solved route path
      // - Area Alert: Incident is nearby (< 10.0 km of the start coordinate or route), but not intersecting
      // - Ignore completely if the incident is further than 10.0 km
      if (hasActiveRoute && distToRoute <= 0.5) {
        // Exclude resolved incidents from active route hazard calculations to prevent ghost blocks
        if (inc.status !== 'resolved') {
          hazards.push(inc);
        } else {
          generalNearby.push(inc);
        }
      } else if (distToStart <= 10.0 || (hasActiveRoute && distToRoute <= 10.0)) {
        generalNearby.push(inc);
      }
    });

    return { routeHazards: hazards, areaIncidents: generalNearby };
  }, [incidents, route, startCoords]);

  // Determine active displayed incidents list based on computed filters and active tab selection
  const displayedIncidents = useMemo(() => {
    const selectedList = (!route && activeTab === 'route') || activeTab === 'area' 
      ? areaIncidents 
      : routeHazards;

    // Sort by severity (Critical -> High -> Moderate -> Low)
    return [...selectedList].sort((a, b) => {
      const weights = { critical: 4, high: 3, moderate: 2, low: 1 };
      const weightA = weights[a.severity as keyof typeof weights] || 0;
      const weightB = weights[b.severity as keyof typeof weights] || 0;
      return weightB - weightA;
    });
  }, [activeTab, route, routeHazards, areaIncidents]);

  // Dynamic status counts derived purely from current relevant list data
  const closuresCount = displayedIncidents.filter(i => i.type === 'closure' && i.status !== 'resolved').length;
  const criticalCount = displayedIncidents.filter(
    i => (i.severity === 'critical' || i.severity === 'high') && i.status !== 'resolved'
  ).length;

  // Compute live traffic conditions rating based on nearby incidents and severity weights
  const computedTrafficCondition = useMemo(() => {
    const activeIncidents = displayedIncidents.filter(i => i.status !== 'resolved');
    if (activeIncidents.length === 0) return 'Clear';

    const hasCritical = activeIncidents.some(i => i.severity === 'critical');
    const hasHigh = activeIncidents.some(i => i.severity === 'high');
    const hasModerate = activeIncidents.some(i => i.severity === 'moderate');

    if (hasCritical) return 'Severe';
    if (hasHigh) return 'Heavy';
    if (hasModerate) return 'Moderate';
    return 'Light';
  }, [displayedIncidents]);

  const getTrafficConditionClass = (condition: string) => {
    switch (condition) {
      case 'Severe': return 'text-[#FF3B30]';
      case 'Heavy': return 'text-[#FF9500]';
      case 'Moderate': return 'text-[#FFCC00]';
      case 'Light': return 'text-[#34C759]';
      default: return 'text-[#34C759]';
    }
  };

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-[12px] overflow-hidden shadow-md flex flex-col hover:border-[#1A1A1A]/80 transition-all duration-300">
      
      {/* Header section with live update status and loading spinner */}
      <div className="p-4 px-5 border-b border-[#1A1A1A] flex items-center justify-between bg-[#0A0A0A]">
        <div className="flex items-center gap-2.5">
          <div className="text-[#FF9500] bg-[#1A0F00] p-1.5 rounded border border-[#FF9500]/10 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v4M12 17h.01M10.3 3.9L2.7 18a2 2 0 001.7 3h15.2a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg>
          </div>
          <h2 className="font-display font-semibold text-[#F5F5F7] text-base leading-none">⚠️ Traffic &amp; Road Alerts</h2>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={refreshTraffic}
            disabled={isLoading}
            className="text-[10px] font-bold text-[#F5F5F7] hover:text-white bg-[#0A0A0A] hover:bg-[#111111] px-3 py-1.5 rounded border border-[#1A1A1A] transition-all shadow-sm active:scale-95 disabled:opacity-50 flex items-center gap-1.5 font-mono-technical"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Syncing...
              </>
            ) : (
              <>
                <span>↻</span> Sync Now
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dynamic Route-Aware Tab Selectors with Compact Badges */}
      <div className="flex border-b border-[#1A1A1A] bg-[#000000]/20 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('route')}
          className={`flex-1 py-2.5 px-4 text-center border-b-2 font-mono-technical transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'route'
              ? 'border-[#FF3B30] text-[#FF3B30] bg-[#1A0707]/10 font-bold'
              : 'border-transparent text-[#8E8E93] hover:text-white'
          }`}
        >
          <span>Route Hazards</span>
          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
            activeTab === 'route' ? 'bg-[#FF3B30]/15 text-[#FF3B30]' : 'bg-[#1A1A1A] text-[#8E8E93]'
          }`}>
            {route ? routeHazards.length : 0}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('area')}
          className={`flex-1 py-2.5 px-4 text-center border-b-2 font-mono-technical transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'area'
              ? 'border-[#FF3B30] text-[#FF3B30] bg-[#1A0707]/10 font-bold'
              : 'border-transparent text-[#8E8E93] hover:text-white'
          }`}
        >
          <span>Nearby Area Alerts</span>
          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
            activeTab === 'area' ? 'bg-[#FF3B30]/15 text-[#FF3B30]' : 'bg-[#1A1A1A] text-[#8E8E93]'
          }`}>
            {areaIncidents.length}
          </span>
        </button>
      </div>

      {/* Dynamic Warning Stats Bar */}
      <div className="grid grid-cols-3 gap-2 bg-[#0A0A0A] p-4 pb-1.5 border-b border-[#1A1A1A]/80">
        <div className="bg-[#111111] border border-[#1A1A1A] p-2 rounded-lg flex flex-col gap-0.5">
          <span className="text-[8px] font-bold text-[#8E8E93] uppercase tracking-wider font-mono-technical">Road Blocks</span>
          <span className="text-xs font-bold text-[#FF9500] flex items-center gap-1 mt-0.5 font-mono-technical truncate">
            🚧 {closuresCount} Active
          </span>
        </div>
        <div className="bg-[#111111] border border-[#1A1A1A] p-2 rounded-lg flex flex-col gap-0.5">
          <span className="text-[8px] font-bold text-[#8E8E93] uppercase tracking-wider font-mono-technical">Major Incidents</span>
          <span className="text-xs font-bold text-[#FF3B30] flex items-center gap-1 mt-0.5 font-mono-technical truncate">
            🚨 {criticalCount} Critical
          </span>
        </div>
        <div className="bg-[#111111] border border-[#1A1A1A] p-2 rounded-lg flex flex-col gap-0.5">
          <span className="text-[8px] font-bold text-[#8E8E93] uppercase tracking-wider font-mono-technical">Conditions</span>
          <span className={`text-xs font-bold flex items-center gap-1 mt-0.5 font-mono-technical truncate ${getTrafficConditionClass(computedTrafficCondition)}`}>
            ● {computedTrafficCondition}
          </span>
        </div>
      </div>

      {/* Freshness / simulated banner status */}
      <div className="px-5 py-2 border-b border-[#1A1A1A] bg-[#000000]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-[#8E8E93] font-mono-technical">
        <span className="text-[10px] text-[#515154]">
          ⓘ Traffic data is simulated for demonstration.
        </span>
        <div className="flex items-center gap-1.5 text-[9px] text-[#8E8E93]">
          <span>Synced: {lastUpdated || 'Initial'}</span>
          <span>•</span>
          <span>Next: {nextRefreshSeconds}s</span>
        </div>
      </div>

      {/* Alerts scrolling container (Fixed height for scrolling to prevent clipping and page-break) */}
      <div className="p-4 px-5 flex flex-col gap-3 flex-1 bg-[#0A0A0A]">
        <div className="max-h-[350px] overflow-y-auto pr-1.5 flex flex-col gap-3 custom-scrollbar">
          {error && (
            <div className="bg-[#1A0707]/40 border border-[#FF3B30]/20 rounded-lg p-3 text-xs text-[#FF8A96] flex gap-2">
              <div className="space-y-0.5">
                <span className="font-bold text-[10px] uppercase tracking-wider block font-mono-technical">Fetch Sync Failed</span>
                <p className="leading-relaxed text-[#EDEFF3]/80">{error}</p>
              </div>
            </div>
          )}

          {!error && displayedIncidents.length === 0 && (
            <div className="py-12 text-center text-[#8E8E93] flex flex-col items-center justify-center gap-2">
              <div className="text-xl">✓</div>
              <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider">
                {route && activeTab === 'route' ? "Route Clear" : "Area Clear"}
              </h3>
              <p className="text-[11px] text-[#515154] max-w-[200px] mx-auto leading-relaxed">
                {route && activeTab === 'route' 
                  ? "No route-specific traffic hazards detected." 
                  : "No nearby traffic alerts detected."}
              </p>
            </div>
          )}

          {displayedIncidents.map((incident) => {
            const dist = getHaversineDistance(startCoords[0], startCoords[1], incident.coordinate[0], incident.coordinate[1]);
            const statusLabel = incident.status.toUpperCase();
            const statusClass = incident.status === 'active' 
              ? 'text-[#FF3B30]' 
              : incident.status === 'clearing' 
                ? 'text-[#FF9500]' 
                : 'text-[#34C759]';

            return (
              <div 
                key={incident.id} 
                className="bg-[#111111]/60 border border-[#1A1A1A]/80 hover:border-[#1A1A1A] rounded-lg p-3.5 flex gap-3.5 transition-all duration-300 animate-fadeIn relative group overflow-hidden"
              >
                {/* Visual side accent matching status */}
                <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${
                  incident.status === 'active' 
                    ? 'bg-[#FF3B30]' 
                    : incident.status === 'clearing' 
                      ? 'bg-[#FF9500]' 
                      : 'bg-[#34C759]'
                }`}></div>

                <div className="text-xl shrink-0 mt-0.5">
                  {getIncidentEmoji(incident.type)}
                </div>
                
                <div className="space-y-1.5 min-w-0 flex-1 pl-1">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <h4 className="font-semibold text-[#F5F5F7] text-[13.5px] leading-tight">
                        {incident.locationName}
                      </h4>
                      <p className="text-[10px] text-[#515154] font-mono-technical uppercase tracking-wider mt-0.5">
                        {incident.type} • Impact: {incident.estimatedImpact.toUpperCase()}
                      </p>
                    </div>
                    <SeverityBadge severity={incident.severity as any} />
                  </div>
                  
                  <p className="text-[12px] text-[#949EAE] leading-[1.45] font-medium">
                    {incident.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-[10px] text-[#515154] pt-2 border-t border-[#1F232D]/40 mt-1 font-mono-technical flex-wrap gap-1">
                    <span className={`font-semibold ${statusClass}`}>
                      ● {statusLabel}
                    </span>
                    <span>
                      📍 {dist.toFixed(1)} km away
                    </span>
                    <span>
                      {new Date(incident.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export default TrafficAlertsSection;
