'use client'

interface MetricCardProps {
  label: string
  value: number | string
  suffix?: string
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red'
}

export function MetricCard({ label, value, suffix = '', color = 'blue' }: MetricCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300',
  }

  return (
    <div className={`rounded-lg p-3 ${colorClasses[color]}`}>
      <div className="text-xs opacity-80 mb-1">{label}</div>
      <div className="text-lg font-bold">
        {value}{suffix}
      </div>
    </div>
  )
}

