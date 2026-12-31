import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Amatic_SC, Nunito } from 'next/font/google'
import './globals.css'
import { AppProvider } from '@/lib/store'

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  weight: ['400', '500', '600', '700', '800', '900'],
})

const amaticSc = Amatic_SC({
  subsets: ['latin'],
  variable: '--font-amatic-sc',
  weight: ['400', '700'],
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://babysteps.app'),
  title: 'babysteps. — Little steps. Big dreams. Us.',
  description:
    'A little space for two people to chase dreams, celebrate progress and grow together. Personal goals, shared dreams, daily tasks and friendly challenges.',
  generator: 'v0.app',
  applicationName: 'babysteps.',
  keywords: ['couples goals', 'shared goals', 'productivity', 'dream tracker', 'babysteps'],
  openGraph: {
    title: 'babysteps. — Little steps. Big dreams. Us.',
    description: 'Your dreams. My dreams. One little universe. Chase dreams, celebrate progress and grow together.',
    type: 'website',
    images: ['/images/hero-couple.webp'],
  },
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#fff9f4',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${nunito.variable} ${amaticSc.variable} bg-background`}>
      <body className="min-h-dvh font-sans antialiased">
        <AppProvider>{children}</AppProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
