import './globals.css'
import type { Metadata } from 'next'
import { Orbitron, Inter } from 'next/font/google'
import { Providers } from './providers'

const orbitron = Orbitron({ 
  subsets: ['latin'],
  variable: '--font-orbitron',
  weight: ['400', '500', '600', '700', '800', '900']
})

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter'
})

export const metadata: Metadata = {
  title: 'LLM Lab - Futuristic AI Experiments',
  description: 'Experiment with LLM parameters in a cyberpunk-inspired interface',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${orbitron.variable} ${inter.variable}`}>
      <body className="font-sans" style={{ fontFamily: 'var(--font-inter)' }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

