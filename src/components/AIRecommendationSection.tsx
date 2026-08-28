import React from 'react';
import { useRoute } from '../context/RouteContext';

export function AIRecommendationSection() {
  const { emergencyType } = useRoute();

  const getEmergencyLabel = () => {
    switch (emergencyType) {
      case 'ambulance': return 'Ambulance';
      case 'police': return 'Police';
      case 'fire': return 'Fire & Rescue';
      default: return 'Emergency Response Unit';
    }
  };

  return (
    <div className="bg-[#111319] border border-[#1F232D] rounded-xl overflow-hidden shadow-lg flex flex-col hover:border-[#1F232D]/80 transition-all duration-300">
      <div className="p-5 flex gap-4 items-start bg-[#111319]">
        <div className="w-[42px] h-[42px] rounded-lg flex-shrink-0 bg-[#211E36] border border-[#8B7CF6]/20 flex items-center justify-center text-[#8B7CF6]">
          <svg width="20" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="3" strokeLinecap="round"/><path d="M9 9h.01M15 9h.01M9 15h6" strokeLinecap="round"/></svg>
        </div>
        <div>
          <div className="font-display font-semibold text-white text-[15px] mb-1">
            AI Recommendation — Recommended route for {getEmergencyLabel()}
          </div>
          <div className="text-[#949EAE] text-xs font-medium leading-relaxed">
            Intelligent routing updates recalculate automatically once the destination is confirmed, prioritizing road closures, protests, and severe congestion blockages to secure the fastest, safest emergency transit corridor.
          </div>
        </div>
      </div>
    </div>
  );
}
export default AIRecommendationSection;
