'use client'

import { FlaskConical, History } from 'lucide-react'

interface TabsProps {
  activeTab: 'new' | 'history'
  onChange: (tab: 'new' | 'history') => void
}

export function Tabs({ activeTab, onChange }: TabsProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-2 sm:space-x-2 sm:gap-0 glass p-2 rounded-lg border-neon relative z-10">
      <button
        onClick={() => onChange('new')}
        className={`flex-1 flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 rounded-md font-medium transition-all relative group ${
          activeTab === 'new'
            ? 'bg-gradient-to-r from-neon-cyan/30 to-neon-blue/30 text-neon-cyan border border-neon-cyan/50 shadow-neon-cyan'
            : 'text-cyan-200/70 hover:bg-neon-cyan/10 hover:text-neon-cyan border border-transparent hover:border-neon-cyan/30'
        }`}
        style={{ fontFamily: 'var(--font-orbitron)' }}
      >
        <FlaskConical className={`w-5 h-5 ${activeTab === 'new' ? 'animate-glow-pulse' : ''}`} />
        <span className="text-sm sm:text-base">NEW EXPERIMENT</span>
        {activeTab === 'new' && (
          <div className="absolute inset-0 bg-neon-cyan/20 blur-xl rounded-md -z-10"></div>
        )}
      </button>
      <button
        onClick={() => onChange('history')}
        className={`flex-1 flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 rounded-md font-medium transition-all relative group ${
          activeTab === 'history'
            ? 'bg-gradient-to-r from-neon-purple/30 to-neon-magenta/30 text-neon-magenta border border-neon-magenta/50 shadow-neon-magenta'
            : 'text-cyan-200/70 hover:bg-neon-purple/10 hover:text-neon-magenta border border-transparent hover:border-neon-magenta/30'
        }`}
        style={{ fontFamily: 'var(--font-orbitron)' }}
      >
        <History className={`w-5 h-5 ${activeTab === 'history' ? 'animate-glow-pulse' : ''}`} />
        <span className="text-sm sm:text-base">HISTORY</span>
        {activeTab === 'history' && (
          <div className="absolute inset-0 bg-neon-magenta/20 blur-xl rounded-md -z-10"></div>
        )}
      </button>
    </div>
  )
}

