import React from 'react';

export function Header() {
  return (
    <header className="border-b border-[#1A1A1A] py-5 px-6 bg-[#000000]/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        {/* Crisp Typographic Brand Lockup */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold tracking-[0.2em] text-[#8E8E93] uppercase font-mono-technical">
              DELHI INTEL EMERGENCY CORRIDOR
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#34C759] animate-pulse"></span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F5F5F7] leading-none">
            Delhi Emergency Route AI
          </h1>
          <p className="text-[#8E8E93] text-xs font-medium">
            AI-powered emergency routing and real-time incident coordination for Delhi.
          </p>
        </div>

        {/* Dynamic active status label */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#051A0B] border border-[#34C759]/20 text-[#34C759] text-[10px] font-bold tracking-[0.05em] font-mono-technical">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34C759] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#34C759]"></span>
          </span>
          ● SYSTEM OPERATIONAL
        </div>

      </div>
    </header>
  );
}
export default Header;
