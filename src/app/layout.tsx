import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'flaunt.fit - AI Fashion Stylist',
  description: 'Get instant AI-powered outfit feedback',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}