import './globals.css'
import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'VCS Frontend Demo',
  description: 'Frontend demonstration of VCS APIs',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-gray-50">
          {children}
          <Toaster position="top-right" />
        </div>
      </body>
    </html>
  )
}
