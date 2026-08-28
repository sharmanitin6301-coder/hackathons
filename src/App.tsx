import React from 'react';
import { Header } from './components/Header';
import { LiveMapSection } from './components/LiveMapSection';
import { EmergencyRouteSection } from './components/EmergencyRouteSection';
import { TrafficAlertsSection } from './components/TrafficAlertsSection';
import { AIRecommendationSection } from './components/AIRecommendationSection';
import { RouteProvider } from './context/RouteContext';
import { TrafficProvider } from './context/TrafficContext';

export default function App() {
  return (
    <RouteProvider>
      <TrafficProvider>
        <div className="min-h-screen bg-[#000000] text-[#F5F5F7] flex flex-col font-sans selection:bg-[#FF3B30]/20 selection:text-white">

          <Header />

          <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col gap-8">
            
            {/* Ultra-Premium Minimalist Flat Stats board - Metallic Dividers and High-Contrast Numbers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#0A0A0A] border border-[#1A1A1A] rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-[#1A1A1A] shadow-md">
              
              {/* Stat 1: Active Nodes */}
              <div className="p-6 flex items-center justify-between group hover:bg-[#111111]/30 transition-all duration-300">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider font-mono-technical">
                    Active Telemetry Nodes
                  </p>
                  <h4 className="text-3xl font-bold text-[#F5F5F7] font-mono-technical tracking-tight">
                    01
                  </h4>
                </div>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#051A0B] text-[#34C759] border border-[#34C759]/10">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h4l2-7 4 14 2-7h6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              </div>

              {/* Stat 2: Mean Delay */}
              <div className="p-6 flex items-center justify-between group hover:bg-[#111111]/30 transition-all duration-300">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider font-mono-technical">
                    Mean Dispatch Latency
                  </p>
                  <h4 className="text-3xl font-bold text-[#F5F5F7] font-mono-technical tracking-tight">
                    8.4 <span className="text-sm font-semibold text-[#8E8E93]">min</span>
                  </h4>
                </div>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#1A0F00] text-[#FF9500] border border-[#FF9500]/10">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3" strokeLinecap="round"/></svg>
                </div>
              </div>

              {/* Stat 3: Completed Trips */}
              <div className="p-6 flex items-center justify-between group hover:bg-[#111111]/30 transition-all duration-300">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider font-mono-technical">
                    Completed Missions (24H)
                  </p>
                  <h4 className="text-3xl font-bold text-[#F5F5F7] font-mono-technical tracking-tight">
                    12
                  </h4>
                </div>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#07051A] text-[#8B7CF6] border border-[#8B7CF6]/10">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/></svg>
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
      </TrafficProvider>
    </RouteProvider>
  );
}
export { App };
