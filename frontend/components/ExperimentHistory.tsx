'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { experimentApi } from '@/lib/api'
import { Experiment } from '@/types'
import { Calendar, Trash2, Eye, Loader2, AlertCircle } from 'lucide-react'

interface ExperimentHistoryProps {
  onViewExperiment: (experiment: Experiment) => void
}

export function ExperimentHistory({ onViewExperiment }: ExperimentHistoryProps) {
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['experiments'],
    queryFn: () => experimentApi.getAll(),
  })

  const deleteMutation = useMutation({
    mutationFn: experimentApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['experiments'] })
    },
  })

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-12 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary-500 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading experiments...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-12">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Failed to load experiments</p>
        </div>
      </div>
    )
  }

  const experiments = data?.experiments || []

  if (experiments.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-12">
        <div className="text-center">
          <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            No experiments yet
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Run your first experiment to see it here
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-6">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
        Experiment History
      </h2>

      <div className="space-y-4">
        {experiments.map((experiment) => {
          // Skip experiments with no results
          if (!experiment.results || experiment.results.length === 0) {
            return null
          }

          const bestResult = experiment.results.reduce((best, current) =>
            current.metrics.quality_score > best.metrics.quality_score ? current : best
          )

          return (
            <div
              key={experiment.id}
              className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {new Date(experiment.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-900 dark:text-white font-medium mb-2 line-clamp-2">
                    {experiment.prompt}
                  </p>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded">
                      {experiment.results.length} results
                    </span>
                    <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded">
                      Best: {bestResult.metrics.quality_score.toFixed(2)}
                    </span>
                    <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-1 rounded">
                      T: {bestResult.parameters.temperature}
                    </span>
                  </div>
                </div>

                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => onViewExperiment(experiment)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="View experiment"
                  >
                    <Eye className="w-5 h-5 text-primary-500" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this experiment?')) {
                        deleteMutation.mutate(experiment.id)
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                    title="Delete experiment"
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

