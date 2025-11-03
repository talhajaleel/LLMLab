'use client'

import { useState } from 'react'
import { Experiment, ExperimentResult } from '@/types'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'
import { Download, TrendingUp, Award } from 'lucide-react'
import { MetricCard } from './MetricCard'
import { exportToJSON, exportToCSV } from '@/lib/export'

interface ExperimentResultsProps {
  experiment: Experiment
}

export function ExperimentResults({ experiment }: ExperimentResultsProps) {
  const [selectedResult, setSelectedResult] = useState<ExperimentResult | null>(
    experiment.results[0] || null
  )

  // Handle experiments with no results
  if (!experiment.results || experiment.results.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-12">
        <div className="text-center">
          <TrendingUp className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            No results available
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            This experiment does not contain any results
          </p>
        </div>
      </div>
    )
  }

  // Find best result by quality score
  const bestResult = experiment.results.reduce((best, current) =>
    current.metrics.quality_score > best.metrics.quality_score ? current : best
  )

  // Prepare chart data
  const chartData = experiment.results.map((result, index) => ({
    name: `T:${result.parameters.temperature}`,
    'Quality Score': result.metrics.quality_score,
    'Readability': result.metrics.readability_score,
    'Diversity': result.metrics.lexical_diversity * 100,
    index,
  }))

  // Radar chart data for selected result
  const radarData = selectedResult
    ? [
        {
          metric: 'Quality',
          value: selectedResult.metrics.quality_score,
          fullMark: 100,
        },
        {
          metric: 'Readability',
          value: selectedResult.metrics.readability_score,
          fullMark: 100,
        },
        {
          metric: 'Diversity',
          value: selectedResult.metrics.lexical_diversity * 100,
          fullMark: 100,
        },
        {
          metric: 'Info Density',
          value: selectedResult.metrics.information_density * 100,
          fullMark: 100,
        },
        {
          metric: 'Relevance',
          value: (selectedResult.metrics.relevance_score || 0.5) * 100,
          fullMark: 100,
        },
      ]
    : []

  return (
    <div className="space-y-6">
      {/* Export Buttons */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Experiment Results
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => exportToJSON(experiment)}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={() => exportToCSV(experiment)}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Best Result Highlight */}
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-3">
            <Award className="w-6 h-6 text-amber-600 dark:text-amber-400 mt-1" />
            <div>
              <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">
                Best Configuration
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-amber-700 dark:text-amber-300">Temperature:</span>
                  <span className="ml-2 font-medium text-amber-900 dark:text-amber-100">
                    {bestResult.parameters.temperature}
                  </span>
                </div>
                <div>
                  <span className="text-amber-700 dark:text-amber-300">Max Tokens:</span>
                  <span className="ml-2 font-medium text-amber-900 dark:text-amber-100">
                    {bestResult.parameters.max_tokens}
                  </span>
                </div>
                <div>
                  <span className="text-amber-700 dark:text-amber-300">Top P:</span>
                  <span className="ml-2 font-medium text-amber-900 dark:text-amber-100">
                    {bestResult.parameters.top_p}
                  </span>
                </div>
                <div>
                  <span className="text-amber-700 dark:text-amber-300">Quality Score:</span>
                  <span className="ml-2 font-medium text-amber-900 dark:text-amber-100">
                    {bestResult.metrics.quality_score.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Quality Comparison
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Quality Score" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {selectedResult && (
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Selected Result Metrics
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar
                    name="Metrics"
                    dataKey="value"
                    stroke="#0ea5e9"
                    fill="#0ea5e9"
                    fillOpacity={0.6}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {experiment.results.map((result, index) => (
          <div
            key={index}
            onClick={() => setSelectedResult(result)}
            className={`cursor-pointer transition-all ${
              selectedResult === result
                ? 'ring-2 ring-primary-500'
                : 'hover:ring-2 hover:ring-slate-300 dark:hover:ring-slate-700'
            }`}
          >
            <ResultCard result={result} index={index} isBest={result === bestResult} />
          </div>
        ))}
      </div>
    </div>
  )
}

interface ResultCardProps {
  result: ExperimentResult
  index: number
  isBest: boolean
}

function ResultCard({ result, index, isBest }: ResultCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-6 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Result #{index + 1}
        </h3>
        {isBest && (
          <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
            <Award className="w-4 h-4" />
            <span>Best</span>
          </div>
        )}
      </div>

      {/* Parameters */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Temperature</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {result.parameters.temperature}
          </div>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Max Tokens</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {result.parameters.max_tokens}
          </div>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Top P</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {result.parameters.top_p}
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <MetricCard
          label="Quality Score"
          value={result.metrics.quality_score}
          suffix="/100"
          color="blue"
        />
        <MetricCard
          label="Readability"
          value={result.metrics.readability_score}
          suffix="/100"
          color="green"
        />
        <MetricCard
          label="Word Count"
          value={result.metrics.word_count}
          color="purple"
        />
        <MetricCard
          label="Diversity"
          value={(result.metrics.lexical_diversity * 100).toFixed(1)}
          suffix="%"
          color="orange"
        />
      </div>

      {/* Response Preview */}
      <div>
        <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Response Preview
        </div>
        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 text-sm text-slate-600 dark:text-slate-400 max-h-32 overflow-y-auto">
          {result.response.substring(0, 200)}
          {result.response.length > 200 && '...'}
        </div>
      </div>
    </div>
  )
}

