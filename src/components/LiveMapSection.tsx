import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useRoute } from '../context/RouteContext';
import { useTraffic } from '../context/TrafficContext';
import { MapViewUpdater } from './MapViewUpdater';

// Custom Marker icons styled beautifully based on chosen Emergency Type (Minimalist design adjustments)
const getEmergencyIcon = (type: string) => {
  const emojiMap: Record<string, string> = {
    ambulance: '🚑',
    police: '🚓',
    fire: '🚒',
    other: '🚨'
  };
  const colorMap: Record<string, string> = {
    ambulance: 'bg-[#FF3B30]',
    police: 'bg-[#007AFF]',
    fire: 'bg-[#FF9500]',
    other: 'bg-[#AF52DE]'
  };
  const emoji = emojiMap[type] || '🚨';
  const bgColor = colorMap[type] || 'bg-[#FF3B30]';

  return L.divIcon({
    className: `custom-emergency-marker-${type}`,
    html: `<div class="w-8 h-8 rounded-full ${bgColor} border-2 border-white flex items-center justify-center shadow-md text-lg animate-bounce" style="margin-left: -4px; margin-top: -4px;">${emoji}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const hospitalIcon = L.divIcon({
  className: 'custom-hospital-marker',
  html: `<div class="w-8 h-8 rounded-full bg-[#34C759] border-2 border-white flex items-center justify-center shadow-md text-lg" style="margin-left: -4px; margin-top: -4px;">🏥</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

// Custom incident icons based on incident type mapped to the strict color-severity system
const createIncidentIcon = (type: string, severity: string) => {
  const emojiMap: Record<string, string> = {
    closure: '🚧',
    accident: '💥',
    construction: '🏗️',
    protest: '📢',
    event: '🎪'
  };
  const bgColors: Record<string, string> = {
    critical: 'bg-[#1A0707] border-[#FF3B30]/20 text-[#FF3B30]',
    high: 'bg-[#1A0F00] border-[#FF9500]/20 text-[#FF9500]',
    moderate: 'bg-[#1A1400] border-[#FFCC00]/20 text-[#FFCC00]',
    low: 'bg-[#051A0B] border-[#34C759]/20 text-[#34C759]'
  };

  const emoji = emojiMap[type] || '⚠️';
  const colorClass = bgColors[severity as keyof typeof bgColors] || 'bg-slate-600 border-white';

  return L.divIcon({
    className: `custom-incident-marker-${type}`,
    html: `<div class="w-7 h-7 rounded-full ${colorClass} border flex items-center justify-center shadow-sm text-sm" style="margin-left: -3px; margin-top: -3px;">${emoji}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  });
};

// Map congestion levels to stroke colors for roads mapping to our strict colors
const getCongestionColor = (level: string) => {
  switch (level) {
    case 'severe': return '#FF3B30';   // var(--danger)
    case 'heavy': return '#FF9500';    // var(--warning)
    case 'moderate': return '#FFCC00'; // var(--caution)
    case 'low': return '#34C759';      // var(--active)
    default: return '#3A3A3C';         // Neutral dark gray
  }
};

/**
 * Click handler subcomponent capturing Leaflet maps coordinate clicks
 * dynamically routing values back to RouteContext based on selection mode.
 */
function MapClickHandler() {
  const { selectionMode, setSelectionMode, setStartCoords, setStartName, setDestCoords, setDestName } = useRoute();

  useMapEvents({
    click(e) {
      const lat = Number(e.latlng.lat.toFixed(5));
      const lng = Number(e.latlng.lng.toFixed(5));

      if (selectionMode === 'start') {
        setStartCoords([lat, lng]);
        setStartName(`Coordinates [${lat}, ${lng}]`);
        setSelectionMode('none');
      } else if (selectionMode === 'dest') {
        setDestCoords([lat, lng]);
        setDestName(`Coordinates [${lat}, ${lng}]`);
        setSelectionMode('none');
      }
    }
  });

  return null;
}

export function LiveMapSection() {
  const { route, startCoords, destCoords, emergencyType, selectionMode } = useRoute();
  const { conditions, incidents } = useTraffic();

  const delhiCenter: [number, number] = [28.6139, 77.2090];

  const getEmergencyLabel = () => {
    switch (emergencyType) {
      case 'ambulance': return 'Ambulance';
      case 'police': return 'Police';
      case 'fire': return 'Fire & Rescue';
      default: return 'Emergency Unit';
    }
  };

  return (
    <div className={`bg-[#0A0A0A] border rounded-[12px] overflow-hidden shadow-md h-[450px] md:h-full flex flex-col group transition-all duration-300 ${
      selectionMode !== 'none' ? 'border-[#FF3B30] ring-1 ring-[#FF3B30]/10' : 'border-[#1A1A1A] hover:border-[#1A1A1A]/80'
    }`}>
      
      <div className="p-4 px-5 border-b border-[#1A1A1A] flex items-center justify-between bg-[#0A0A0A]">
        <div className="flex items-center gap-2.5">
          <div className="text-[#34C759] bg-[#051A0B] p-1.5 rounded border border-[#34C759]/10 flex items-center justify-center">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-6.5-7-11a7 7 0 0114 0c0 4.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
          </div>
          <h2 className="font-display font-semibold text-[#F5F5F7] text-base leading-none">Live Emergency Map</h2>
        </div>

        {selectionMode !== 'none' ? (
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#FF3B30] bg-[#1A0707] border border-[#FF3B30]/10 px-2.5 py-1.5 rounded font-mono-technical animate-pulse">
            🗺️ TAP ON MAP TO SET {selectionMode.toUpperCase()}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#34C759] bg-[#051A0B] border border-[#34C759]/10 px-2.5 py-1.5 rounded font-mono-technical">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34C759] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#34C759]"></span>
            </span>
            ● GPS ACTIVE • SIMULATED TRAFFIC
          </div>
        )}
      </div>

      <div className="flex-1 bg-[#0D1119] relative z-10" style={{ minHeight: '380px' }}>
        <MapContainer 
          center={delhiCenter} 
          zoom={12} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler />

          {/* Render dynamic Delhi Road Traffic Flow lines */}
          {conditions.map((road) => (
            <Polyline
              key={road.id}
              positions={road.coordinates}
              pathOptions={{
                color: getCongestionColor(road.congestionLevel),
                weight: 4,
                opacity: 0.65,
                lineJoin: 'round'
              }}
            >
              <Popup>
                <div className="text-slate-900 font-sans p-1 text-xs">
                  <div className="font-bold">{road.roadName}</div>
                  <div className="mt-1 flex flex-col gap-0.5 text-[11px] text-slate-600">
                    <div>Congestion: <span className="font-semibold uppercase" style={{ color: getCongestionColor(road.congestionLevel) }}>{road.congestionLevel}</span></div>
                    <div>Avg Speed: <span className="font-semibold text-slate-800">{road.speedKmh} km/h</span> / Free-flow: {road.freeFlowSpeedKmh} km/h</div>
                  </div>
                </div>
              </Popup>
            </Polyline>
          ))}

          {/* Render Traffic Incidents */}
          {incidents.map((incident) => (
            <Marker 
              key={incident.id} 
              position={incident.coordinate} 
              icon={createIncidentIcon(incident.type, incident.severity)}
            >
              <Popup>
                <div className="text-slate-900 font-sans p-1 text-xs max-w-[200px]">
                  <div className="font-bold flex items-center gap-1">
                    <span className="capitalize">{incident.type}</span> ({incident.severity})
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium mt-0.5">{incident.locationName}</div>
                  <div className="mt-1.5 border-t border-slate-100 pt-1.5 leading-relaxed text-slate-600 text-[10px]">{incident.description}</div>
                </div>
              </Popup>
            </Marker>
          ))}
          
          <Marker position={startCoords} icon={getEmergencyIcon(emergencyType)}>
            <Popup>
              <div className="text-slate-900 font-sans p-1">
                <div className="font-bold text-sm flex items-center gap-1">
                  <span>Unit Icon</span> {getEmergencyLabel()}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Start Location Node</div>
              </div>
            </Popup>
          </Marker>
          
          <Marker position={destCoords} icon={hospitalIcon}>
            <Popup>
              <div className="text-slate-900 font-sans p-1">
                <div className="font-bold text-sm flex items-center gap-1">
                  <span>🏥</span> Destination Terminal
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Primary Target Hospital</div>
              </div>
            </Popup>
          </Marker>

          {/* Render driving road polyline if calculated */}
          {route && (
            <>
              <Polyline
                positions={route.coordinates}
                pathOptions={{
                  color: '#34C759', // var(--active) base route track
                  weight: 6,
                  opacity: 0.9,
                  lineJoin: 'round',
                  lineCap: 'round'
                }}
              />
              <Polyline
                positions={route.coordinates}
                pathOptions={{
                  color: '#F5F5F7', // var(--text-1) core glow
                  weight: 2,
                  opacity: 1,
                  lineJoin: 'round',
                  lineCap: 'round'
                }}
              />
              <MapViewUpdater coordinates={route.coordinates} />
            </>
          )}
        </MapContainer>
      </div>
    </div>
  );
}
export default LiveMapSection;
