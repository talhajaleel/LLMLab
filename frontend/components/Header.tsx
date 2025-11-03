'use client'

import { Beaker, Zap } from 'lucide-react'

export function Header() {
  return (
    <header className="glass border-b border-neon-cyan/30 shadow-neon-blue sticky top-0 z-50 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="relative group">
              <div className="absolute inset-0 bg-neon-cyan/30 blur-xl rounded-lg group-hover:bg-neon-cyan/50 transition-all"></div>
              <div className="relative bg-gradient-to-br from-neon-cyan/20 to-neon-purple/20 p-2 sm:p-3 rounded-lg border border-neon-cyan/50 shadow-neon-cyan group-hover:shadow-neon-purple transition-all">
                <Beaker className="w-6 h-6 sm:w-8 sm:h-8 text-neon-cyan animate-float" />
              </div>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-neon-cyan flex items-center gap-2" 
                  style={{ fontFamily: 'var(--font-orbitron)' }}>
                <span className="hidden sm:inline">LLM LAB</span>
                <span className="sm:hidden">LLM</span>
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-neon-magenta animate-glow-pulse" />
              </h1>
              <p className="text-xs sm:text-sm text-cyan-200/70 hidden sm:block">
                <span className="text-neon-purple">AI</span> Experimentation Platform
              </p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-full border border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan text-xs font-medium"
                 style={{ fontFamily: 'var(--font-orbitron)' }}>
              ONLINE
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

