import React from 'react';
import { useTraffic } from '../context/TrafficContext';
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

  const getIncidentEmoji = (type: string) => {
    switch (type) {
      case 'closure': return '🚧';
      case 'accident': return '💥';
      case 'construction': return '🏗️';
      case 'protest': return '📢';
      default: return '🎪';
    }
  };

  // Sort incidents by severity weight so high/critical items stay at the top of the feed
  const sortedIncidents = [...incidents].sort((a, b) => {
    const weights = { critical: 4, high: 3, moderate: 2, low: 1 };
    const weightA = weights[a.severity as keyof typeof weights] || 0;
    const weightB = weights[b.severity as keyof typeof weights] || 0;
    return weightB - weightA;
  });

  // Sum active indicators
  const closuresCount = incidents.filter(i => i.type === 'closure').length;
  const criticalCount = incidents.filter(i => i.severity === 'critical' || i.severity === 'high').length;

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-[12px] overflow-hidden shadow-md flex flex-col hover:border-[#1A1A1A]/80 transition-all duration-300">
      
      {/* Header section with live update status and loading spinner */}
      <div className="p-4 px-5 border-b border-[#1A1A1A] flex items-center justify-between bg-[#0A0A0A]">
        <div className="flex items-center gap-2.5">
          <div className="text-[#FF9500] bg-[#1A0F00] p-1.5 rounded border border-[#FF9500]/10 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v4M12 17h.01M10.3 3.9L2.7 18a2 2 0 001.7 3h15.2a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg>
          </div>
          <h2 className="font-display font-semibold text-[#F5F5F7] text-base leading-none">Traffic &amp; Road Alerts</h2>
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

      {/* Freshness banner status */}
      <div className="px-5 py-2.5 border-b border-[#1A1A1A] bg-[#000000]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isSimulated ? (
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#FF8A96] bg-[#1A0707] px-2 py-0.5 rounded border border-[#FF3B30]/10 font-mono-technical">
              ⚠️ Using simulated traffic data
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#34C759] bg-[#051A0B] px-2 py-0.5 rounded border border-[#34C759]/10 font-mono-technical">
              ● LIVE TRAFFIC DATA
            </span>
          )}
        </div>
        <div className="text-[11px] text-[#8E8E93] flex items-center justify-between sm:justify-start gap-2 font-mono-technical">
          <span>Synced: {lastUpdated || 'Initial'}</span>
          <span className="text-[#1A1A1A]">|</span>
          <span>Next: {nextRefreshSeconds}s</span>
        </div>
      </div>

      <div className="p-4 px-5 flex flex-col gap-4 flex-1 bg-[#0A0A0A]">
        {/* Dynamic Warning Stats Bar */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#111111] border border-[#1A1A1A] p-3 rounded-[10px] flex flex-col gap-1.5">
            <span className="text-[10.5px] font-bold text-[#8E8E93] uppercase tracking-[0.06em] font-mono-technical">Road Blocks</span>
            <span className="text-[15px] font-bold text-[#FF9500] flex items-center gap-1.5 font-mono-technical">
              🚧 {closuresCount} Active
            </span>
          </div>
          <div className="bg-[#111111] border border-[#1A1A1A] p-3 rounded-[10px] flex flex-col gap-1.5">
            <span className="text-[10.5px] font-bold text-[#8E8E93] uppercase tracking-[0.06em] font-mono-technical">Major Incidents</span>
            <span className="text-[15px] font-bold text-[#FF3B30] flex items-center gap-1.5 font-mono-technical">
              🚨 {criticalCount} Critical
            </span>
          </div>
        </div>

        {/* Alerts scrolling container divided with hairline */}
        <div className="max-h-[200px] overflow-y-auto pr-1 flex flex-col custom-scrollbar">
          {error && (
            <div className="bg-[#1A0707]/40 border border-[#FF3B30]/20 rounded-[10px] p-3 text-xs text-[#FF8A96] flex gap-2">
              <div className="space-y-0.5">
                <span className="font-bold text-[10px] uppercase tracking-wider block font-mono-technical">Fetch Sync Failed</span>
                <p className="leading-relaxed text-[#EDEFF3]/80">{error}</p>
              </div>
            </div>
          )}

          {!error && sortedIncidents.length === 0 && (
            <div className="py-8 text-center text-[#8E8E93] text-xs font-medium">
              Scanning channels... No active incidents detected.
            </div>
          )}

          {sortedIncidents.map((incident, idx) => (
            <div 
              key={incident.id} 
              className={`py-3.5 flex gap-3 ${idx !== 0 ? 'border-t border-[#121212]' : ''} transition-colors duration-200`}
            >
              <div className="text-xl shrink-0">
                {getIncidentEmoji(incident.type)}
              </div>
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-semibold text-[#F5F5F7] text-[13.5px] truncate">
                    {incident.locationName}
                  </span>
                  <SeverityBadge severity={incident.severity as any} />
                </div>
                <p className="text-[12.5px] text-[#949EAE] leading-[1.5]">
                  {incident.description}
                </p>
                <div className="flex items-center justify-between text-[11px] text-[#8E8E93] pt-1 mt-1 font-mono-technical">
                  <span className="capitalize">{incident.type} • Active</span>
                  <span>{new Date(incident.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export default TrafficAlertsSection;
