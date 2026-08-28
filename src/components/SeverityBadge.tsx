import React from 'react';

interface SeverityBadgeProps {
  severity: 'critical' | 'high' | 'moderate' | 'low';
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const styles = {
    critical: {
      bg: 'bg-[#1A0707]',
      border: 'border-[#FF3B30]/20',
      text: 'text-[#FF3B30]'
    },
    high: {
      bg: 'bg-[#1A0F00]',
      border: 'border-[#FF9500]/20',
      text: 'text-[#FF9500]'
    },
    moderate: {
      bg: 'bg-[#1A1400]',
      border: 'border-[#FFCC00]/20',
      text: 'text-[#FFCC00]'
    },
    low: {
      bg: 'bg-[#051A0B]',
      border: 'border-[#34C759]/20',
      text: 'text-[#34C759]'
    }
  };

  const current = styles[severity] || styles.moderate;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider border ${current.bg} ${current.border} ${current.text} font-mono-technical uppercase`}>
      {severity}
    </span>
  );
}
export default SeverityBadge;
