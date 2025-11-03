export interface ParameterRange {
  temperature: number[]
  max_tokens: number[]
  top_p: number[]
}

export interface ExperimentRequest {
  prompt: string
  parameter_ranges: ParameterRange
  model: string
}

export interface Metrics {
  word_count: number
  character_count: number
  sentence_count: number
  avg_word_length: number
  readability_score: number
  lexical_diversity: number
  sentiment_polarity: number
  information_density: number
  relevance_score?: number
  quality_score: number
}

export interface ExperimentResult {
  parameters: {
    temperature: number
    max_tokens: number
    top_p: number
  }
  response: string
  metrics: Metrics
  model: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export interface Experiment {
  id: number
  prompt: string
  timestamp: string
  results: ExperimentResult[]
}

export interface Model {
  id: string
  name: string
  provider: string
}

