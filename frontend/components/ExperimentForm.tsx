'use client'

import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { experimentApi, modelsApi } from '@/lib/api'
import { Experiment, ExperimentRequest } from '@/types'
import { Loader2, Play, Plus, X } from 'lucide-react'

interface ExperimentFormProps {
  onExperimentComplete: (experiment: Experiment) => void
}

export function ExperimentForm({ onExperimentComplete }: ExperimentFormProps) {
  const [prompt, setPrompt] = useState('')
  const [model, setModel] = useState('mock')
  const [temperatures, setTemperatures] = useState<number[]>([0.3, 0.7, 1.0])
  const [maxTokens, setMaxTokens] = useState<number[]>([150])
  const [topP, setTopP] = useState<number[]>([1.0])

  const { data: modelsData } = useQuery({
    queryKey: ['models'],
    queryFn: modelsApi.getAll,
  })

  const mutation = useMutation({
    mutationFn: (request: ExperimentRequest) => experimentApi.create(request),
    onSuccess: (data) => {
      onExperimentComplete(data)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!prompt.trim()) {
      alert('Please enter a prompt')
      return
    }

    const request: ExperimentRequest = {
      prompt: prompt.trim(),
      model,
      parameter_ranges: {
        temperature: temperatures,
        max_tokens: maxTokens,
        top_p: topP,
      },
    }

    mutation.mutate(request)
  }

  const addValue = (
    setter: React.Dispatch<React.SetStateAction<number[]>>,
    current: number[],
    value: number
  ) => {
    if (!current.includes(value)) {
      setter([...current, value])
    }
  }

  const removeValue = (
    setter: React.Dispatch<React.SetStateAction<number[]>>,
    current: number[],
    value: number
  ) => {
    setter(current.filter((v) => v !== value))
  }

  const totalCombinations = temperatures.length * maxTokens.length * topP.length

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 p-6">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
        Create New Experiment
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Prompt */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-800 dark:text-white resize-none"
            rows={4}
            placeholder="Enter your prompt here..."
            required
          />
        </div>

        {/* Model Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Model
          </label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-800 dark:text-white"
          >
            {modelsData?.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.provider})
              </option>
            ))}
          </select>
        </div>

        {/* Parameter Ranges */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Temperature */}
          <ParameterInput
            label="Temperature"
            values={temperatures}
            onAdd={(value) => addValue(setTemperatures, temperatures, value)}
            onRemove={(value) => removeValue(setTemperatures, temperatures, value)}
            min={0}
            max={2}
            step={0.1}
            description="Controls randomness (0=deterministic, 2=very creative)"
          />

          {/* Max Tokens */}
          <ParameterInput
            label="Max Tokens"
            values={maxTokens}
            onAdd={(value) => addValue(setMaxTokens, maxTokens, value)}
            onRemove={(value) => removeValue(setMaxTokens, maxTokens, value)}
            min={50}
            max={500}
            step={50}
            description="Maximum response length"
          />

          {/* Top P */}
          <ParameterInput
            label="Top P"
            values={topP}
            onAdd={(value) => addValue(setTopP, topP, value)}
            onRemove={(value) => removeValue(setTopP, topP, value)}
            min={0}
            max={1}
            step={0.1}
            description="Nucleus sampling parameter"
          />
        </div>

        {/* Experiment Info */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Total combinations:</strong> {totalCombinations}
            {totalCombinations > 20 && (
              <span className="ml-2 text-orange-600 dark:text-orange-400">
                (Large number of API calls - consider reducing parameter ranges)
              </span>
            )}
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-slate-400 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-md"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Running Experiment...</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>Run Experiment</span>
            </>
          )}
        </button>

        {mutation.isError && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-sm text-red-800 dark:text-red-200">
              Error: {mutation.error instanceof Error ? mutation.error.message : 'Failed to run experiment'}
            </p>
          </div>
        )}
      </form>
    </div>
  )
}

interface ParameterInputProps {
  label: string
  values: number[]
  onAdd: (value: number) => void
  onRemove: (value: number) => void
  min: number
  max: number
  step: number
  description: string
}

function ParameterInput({
  label,
  values,
  onAdd,
  onRemove,
  min,
  max,
  step,
  description,
}: ParameterInputProps) {
  const [inputValue, setInputValue] = useState('')

  const handleAdd = () => {
    const value = parseFloat(inputValue)
    if (!isNaN(value) && value >= min && value <= max) {
      onAdd(value)
      setInputValue('')
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        {label}
      </label>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
        {description}
      </p>
      <div className="flex space-x-2 mb-2">
        <input
          type="number"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          min={min}
          max={max}
          step={step}
          className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-slate-800 dark:text-white"
          placeholder={`${min}-${max}`}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 p-2 rounded-md transition-colors"
        >
          <Plus className="w-5 h-5 text-slate-700 dark:text-slate-300" />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <div
            key={value}
            className="bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full text-sm flex items-center space-x-1"
          >
            <span>{value}</span>
            <button
              type="button"
              onClick={() => onRemove(value)}
              className="hover:bg-primary-200 dark:hover:bg-primary-800 rounded-full p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

