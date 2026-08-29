import React from 'react';
import { Header } from './components/Header';
import { LiveMapSection } from './components/LiveMapSection';
import { EmergencyRouteSection } from './components/EmergencyRouteSection';
import { TrafficAlertsSection } from './components/TrafficAlertsSection';
import { AIRecommendationSection } from './components/AIRecommendationSection';
import { RouteProvider, useRoute } from './context/RouteContext';
import { TrafficProvider } from './context/TrafficContext';

function DashboardGrid() {
  const { 
    route, 
    startCoords, 
    startName, 
    destCoords, 
    destName, 
    emergencyType, 
    hazardAlerts, 
    selectionMode, 
    setSelectionMode 
  } = useRoute();

  // 1. Get visual formatted labels for Emergency Unit selection
  const getEmergencyLabel = () => {
    switch (emergencyType) {
      case 'ambulance': return '🚑 Ambulance';
      case 'police': return '🚓 Police Security';
      case 'fire': return '🚒 Fire & Rescue';
      default: return '🆘 Local Emergency';
    }
  };

  // 2. Compute the dynamic Route Status state
  const getRouteStatusLabel = () => {
    if (!startCoords || !destCoords) return 'Awaiting locations';
    if (!route) return 'Ready to calculate';
    if (hazardAlerts.length > 0) return 'Route has hazards ⚠';
    return '✓ Route calculated (Safe)';
  };

  const getRouteStatusClass = () => {
    if (!startCoords || !destCoords) return 'text-[#8E8E93]';
    if (!route) return 'text-[#FF9500] animate-pulse';
    if (hazardAlerts.length > 0) return 'text-[#FF3B30] font-bold';
    return 'text-[#34C759] font-bold';
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#F5F5F7] flex flex-col font-sans selection:bg-[#FF3B30]/20 selection:text-white">
      
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 sm:pt-4 md:p-8 md:pt-4 flex flex-col gap-6">
        
        {/* Real-time Dynamic Telemetry Banner (Replacing static dashboard cards) */}
        <div className="grid grid-cols-1 md:grid-cols-5 bg-[#0A0A0A] border border-[#1A1A1A] rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#1A1A1A] shadow-md">
          
          {/* Column 1: Active Unit class */}
          <div className="p-4 flex flex-col justify-center min-h-[70px]">
            <span className="text-[9px] font-bold text-[#515154] uppercase tracking-wider font-mono-technical">
              Active Emergency Type
            </span>
            <span className="text-sm font-bold text-[#F5F5F7] mt-1 flex items-center gap-1.5">
              {getEmergencyLabel()}
            </span>
          </div>

          {/* Column 2: Solved Transit Status */}
          <div className="p-4 flex flex-col justify-center min-h-[70px]">
            <span className="text-[9px] font-bold text-[#515154] uppercase tracking-wider font-mono-technical">
              Route Status
            </span>
            <span className={`text-xs font-semibold mt-1 uppercase font-mono-technical ${getRouteStatusClass()}`}>
              {getRouteStatusLabel()}
            </span>
          </div>

          {/* Column 3: Solved Transit Distance */}
          <div className="p-4 flex flex-col justify-center min-h-[70px]">
            <span className="text-[9px] font-bold text-[#515154] uppercase tracking-wider font-mono-technical">
              Route Distance
            </span>
            <span className="text-sm font-bold text-[#F5F5F7] font-mono-technical mt-1">
              {route ? `${route.distanceKm} km` : '—'}
            </span>
          </div>

          {/* Column 4: Solved Transit Duration */}
          <div className="p-4 flex flex-col justify-center min-h-[70px]">
            <span className="text-[9px] font-bold text-[#515154] uppercase tracking-wider font-mono-technical">
              ETA / Transit Duration
            </span>
            <span className="text-sm font-bold text-[#F5F5F7] font-mono-technical mt-1">
              {route ? `${route.durationMins} min` : '—'}
            </span>
          </div>

          {/* Column 5: Path Corridor Hazards summary */}
          <div className="p-4 flex flex-col justify-center min-h-[70px]">
            <span className="text-[9px] font-bold text-[#515154] uppercase tracking-wider font-mono-technical">
              Active Path Hazards
            </span>
            <span className={`text-xs font-semibold mt-1 uppercase font-mono-technical ${
              route && hazardAlerts.length > 0 ? 'text-[#FF3B30]' : 'text-[#34C759]'
            }`}>
              {route && hazardAlerts.length > 0 ? `⚠ ${hazardAlerts.length} Route Hazards` : '✓ Clear Corridor'}
            </span>
          </div>

        </div>

        {/* Location-Toggles Quick Actions Navigation bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#0A0A0A] border border-[#1A1A1A] p-4 rounded-xl shadow-sm">
          
          {/* Node 1: Current Origin coordinates and mapping mode toggle */}
          <div className="space-y-1.5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9px] font-bold text-[#8E8E93] uppercase tracking-wider font-mono-technical flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34C759]"></span>
                📍 Current Location (Start)
              </span>
              <span className="text-[10px] font-bold text-[#515154] font-mono-technical uppercase">
                {startName.startsWith('My Location') ? '✓ detected' : 'default coords'}
              </span>
            </div>
            <div className="text-xs font-mono-technical text-[#F5F5F7] bg-[#111111] p-2.5 rounded border border-[#1A1A1A] truncate">
              {startName} (lat: {startCoords[0]}, lng: {startCoords[1]})
            </div>
          </div>

          {/* Node 2: Target coordinates and destination mapping triggers */}
          <div className="space-y-1.5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9px] font-bold text-[#8E8E93] uppercase tracking-wider font-mono-technical flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B30]"></span>
                🎯 Target Destination
              </span>
              <span className="text-[10px] font-bold text-[#515154] font-mono-technical uppercase">
                {destName !== 'AIIMS Delhi Hospital' ? '✓ custom point' : 'default hospital'}
              </span>
            </div>
            <div className="text-xs font-mono-technical text-[#F5F5F7] bg-[#111111] p-2.5 rounded border border-[#1A1A1A] truncate">
              {destName} (lat: {destCoords[0]}, lng: {destCoords[1]})
            </div>
          </div>

        </div>

        {/* Dashboard Panels Grid Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Map Visualization Panel: Span 7 columns on desktop */}
          <div className="lg:col-span-7 flex flex-col h-full">
            <LiveMapSection />
          </div>

          {/* Right Info Panels: Span 5 columns on desktop */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <EmergencyRouteSection />
            <TrafficAlertsSection />
            <AIRecommendationSection />
          </div>
        </div>
      </main>

      {/* Control Room Footer */}
      <footer className="border-t border-[#1A1A1A] bg-[#000000] py-5 px-6 text-center text-[#8E8E93] text-[10px] font-mono-technical">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            &copy; {new Date().getFullYear()} Delhi Emergency Operations Centre. Standard Navigation Backbone.
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-white transition-colors cursor-pointer">SECURITY CORE v4.0</span>
            <span className="hover:text-white transition-colors cursor-pointer">SUPPORT CONTROL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <RouteProvider>
      <TrafficProvider>
        <DashboardGrid />
      </TrafficProvider>
    </RouteProvider>
  );
}
export { App };
