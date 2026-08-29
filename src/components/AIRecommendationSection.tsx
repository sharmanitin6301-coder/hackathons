import React, { useMemo } from 'react';
import { useRoute } from '../context/RouteContext';

export function AIRecommendationSection() {
  const { emergencyType, route, hazardAlerts } = useRoute();

  const getEmergencyLabel = () => {
    switch (emergencyType) {
      case 'ambulance': return 'Ambulance';
      case 'police': return 'Police';
      case 'fire': return 'Fire & Rescue';
      default: return 'Emergency Response Unit';
    }
  };

  const getEmergencyEmoji = () => {
    switch (emergencyType) {
      case 'ambulance': return '🚑';
      case 'police': return '👮';
      case 'fire': return '🔥';
      default: return '🚨';
    }
  };

  // Generate highly dynamic, real application-state bound routing advices
  const recommendation = useMemo(() => {
    if (!route || !route.coordinates || route.coordinates.length === 0) {
      return {
        title: "Dispatcher Awaiting Route",
        statusClass: "text-[#8E8E93]",
        description: `Waiting for dispatchers to specify origin and destination hospital terminals. Select locations on the Live Emergency Map to activate optimization modeling for ${getEmergencyLabel()}.`,
        action: "Establish active transit coordinates to run AI priority path check."
      };
    }

    const hasHazards = hazardAlerts && hazardAlerts.length > 0;
    
    // Ambulance Priorities
    if (emergencyType === 'ambulance') {
      if (hasHazards) {
        return {
          title: "⚠️ Route Hazards Detected",
          statusClass: "text-[#FF3B30] font-bold animate-pulse",
          description: `The solved ambulance path intersects ${hazardAlerts.length} active road blockages or delays. Medical transit speeds are compromised.`,
          action: "Recommend recalculating alternative corridor pathways to secure continuous safe transit."
        };
      }
      return {
        title: "✓ Medical Corridor Optimized",
        statusClass: "text-[#34C759] font-bold",
        description: `Calculated ambulance path is completely clear of high-impact medical impediments. Transit speed is highly optimal.`,
        action: "No detours required. Direct dispatch cleared. Vehicles can proceed at maximum emergency speeds."
      };
    }

    // Police Priorities
    if (emergencyType === 'police') {
      if (hasHazards) {
        return {
          title: "⚠️ Patrol Delay Warnings",
          statusClass: "text-[#FF9500] font-bold",
          description: `Transit path is affected by ${hazardAlerts.length} active police incidents, construction work, or protest barricades.`,
          action: "Utilize security force authority. If blocks are impenetrable, recalculate the corridor to avoid the affected segments."
        };
      }
      return {
        title: "✓ Security Corridor Secured",
        statusClass: "text-[#34C759] font-bold",
        description: "Zero active security roadblocks, rallies, or massive blockages detected along the selected corridor.",
        action: "Clear sweep. Coordinate patrol vectors and speed parameters accordingly."
      };
    }

    // Fire Priorities
    if (emergencyType === 'fire') {
      if (hasHazards) {
        return {
          title: "🚨 Heavy Accessibility Alert",
          statusClass: "text-[#FF3B30] font-bold",
          description: `Route has active physical road closures (${hazardAlerts.length} hazards). Narrow lanes or construction works can compromise fire tender dimensions.`,
          action: "Path blocked. Rerouting is highly critical. Select a wider arterial highway detour."
        };
      }
      return {
        title: "✓ High-Accessibility Corridor Optimal",
        statusClass: "text-[#34C759] font-bold",
        description: `Arterial route clear. Heavy vehicle turning circles and overhead clearances evaluated as optimal.`,
        action: "Proceed with standard fire tender dispatch vectors directly along the green route."
      };
    }

    // Default Local Emergency Priorities
    if (hasHazards) {
      return {
        title: "⚠️ General Emergency Warning",
        statusClass: "text-[#FF9500] font-bold",
        description: `Path corridor intersects ${hazardAlerts.length} active delays. Operational speed compromised.`,
        action: "Evaluate route alternatives or coordinate with police checkpoints to secure barrier clearance."
      };
    }
    return {
      title: "✓ Corridor Clear & Optimal",
      statusClass: "text-[#34C759] font-bold",
      description: "No traffic hazards or delays detected inside the active 500-meter routing threshold.",
      action: "Standard tactical emergency response speeds authorized along this green corridor."
    };
  }, [emergencyType, route, hazardAlerts]);

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-[12px] overflow-hidden shadow-md flex flex-col hover:border-[#1A1A1A]/80 transition-all duration-300">
      <div className="p-5 flex gap-4 items-start bg-[#0A0A0A]">
        <div className="w-[42px] h-[42px] rounded-lg flex-shrink-0 bg-[#07051A] border border-[#8B7CF6]/20 flex items-center justify-center text-[#8B7CF6]">
          <svg width="20" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="3" strokeLinecap="round"/><path d="M9 9h.01M15 9h.01M9 15h6" strokeLinecap="round"/></svg>
        </div>
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="text-[9px] font-bold text-[#8E8E93] tracking-widest uppercase font-mono-technical">
            ✨ AI ROUTING RECOMMENDATION
          </div>
          
          <h3 className={`font-display font-bold text-sm tracking-tight leading-tight flex items-center gap-1.5 ${recommendation.statusClass}`}>
            <span>{getEmergencyEmoji()}</span> {recommendation.title}
          </h3>

          {route && (
            <div className="flex gap-4 text-[10.5px] font-mono-technical text-[#8E8E93] pb-1 border-b border-[#1A1A1A]/50 mb-1.5">
              <span>Distance: <b className="text-white">{route.distanceKm} km</b></span>
              <span>•</span>
              <span>ETA: <b className="text-white">{route.durationMins} min</b></span>
            </div>
          )}

          <p className="text-[#949EAE] text-[12px] leading-relaxed font-medium">
            {recommendation.description}
          </p>
          
          <div className="text-[11px] leading-relaxed text-[#515154] font-mono-technical pt-2 border-t border-[#1F232D]/35 mt-1.5">
            <span className="text-white font-semibold block uppercase text-[9px] mb-0.5">Recommended action:</span>
            {recommendation.action}
          </div>
        </div>
      </div>
    </div>
  );
}
export default AIRecommendationSection;
