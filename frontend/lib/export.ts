import { Experiment } from '@/types'

export function exportToJSON(experiment: Experiment) {
  const dataStr = JSON.stringify(experiment, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `experiment_${experiment.id}_${Date.now()}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export function exportToCSV(experiment: Experiment) {
  const headers = [
    'Temperature',
    'Max Tokens',
    'Top P',
    'Quality Score',
    'Readability Score',
    'Lexical Diversity',
    'Sentiment Polarity',
    'Information Density',
    'Relevance Score',
    'Word Count',
    'Character Count',
    'Sentence Count',
    'Response',
  ]

  const rows = experiment.results.map((result) => [
    result.parameters.temperature,
    result.parameters.max_tokens,
    result.parameters.top_p,
    result.metrics.quality_score,
    result.metrics.readability_score,
    result.metrics.lexical_diversity,
    result.metrics.sentiment_polarity,
    result.metrics.information_density,
    result.metrics.relevance_score || '',
    result.metrics.word_count,
    result.metrics.character_count,
    result.metrics.sentence_count,
    `"${result.response.replace(/"/g, '""')}"`, // Escape quotes in CSV
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n')

  const dataBlob = new Blob([csvContent], { type: 'text/csv' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `experiment_${experiment.id}_${Date.now()}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

