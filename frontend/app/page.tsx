'use client'

import { useState } from 'react'
import { ExperimentForm } from '@/components/ExperimentForm'
import { ExperimentResults } from '@/components/ExperimentResults'
import { ExperimentHistory } from '@/components/ExperimentHistory'
import { Header } from '@/components/Header'
import { Tabs } from '@/components/Tabs'
import { Experiment } from '@/types'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new')
  const [currentExperiment, setCurrentExperiment] = useState<Experiment | null>(null)

  const handleExperimentComplete = (experiment: Experiment) => {
    setCurrentExperiment(experiment)
  }

  const handleViewExperiment = (experiment: Experiment) => {
    setCurrentExperiment(experiment)
    setActiveTab('new')
  }

  return (
    <div className="min-h-screen relative">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12 max-w-7xl relative z-10">
        <div className="mb-8 sm:mb-12 text-center animate-fade-in">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6" 
              style={{ fontFamily: 'var(--font-orbitron)' }}>
            <span className="text-neon-cyan animate-glow-pulse">LLM</span>{' '}
            <span className="text-white">EXPERIMENT</span>{' '}
            <span className="text-neon-magenta animate-glow-pulse">LAB</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-cyan-200/80 max-w-2xl mx-auto px-4">
            Experiment with different LLM parameters and discover optimal configurations 
            in a <span className="text-neon-cyan font-semibold">futuristic</span> environment
          </p>
        </div>

        <Tabs activeTab={activeTab} onChange={setActiveTab} />

        <div className="mt-6 animate-slide-up">
          {activeTab === 'new' ? (
            <div className="space-y-6">
              <ExperimentForm onExperimentComplete={handleExperimentComplete} />
              {currentExperiment && (
                <ExperimentResults experiment={currentExperiment} />
              )}
            </div>
          ) : (
            <ExperimentHistory onViewExperiment={handleViewExperiment} />
          )}
        </div>
      </main>

      <footer className="glass border-t border-neon-cyan/20 mt-12 relative z-10">
        <div className="container mx-auto px-4 py-6 text-center">
          <p className="text-cyan-200/60 text-sm sm:text-base">
            <span className="text-neon-cyan" style={{ fontFamily: 'var(--font-orbitron)' }}>
              LLM LAB
            </span>
            {' '}- Compare parameters, optimize results
          </p>
        </div>
      </footer>
    </div>
  )
}

