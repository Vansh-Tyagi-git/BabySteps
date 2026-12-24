import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Caveat, Nunito } from 'next/font/google'
import './globals.css'
import { AppProvider } from '@/lib/store'

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  weight: ['400', '500', '600', '700', '800', '900'],
})

const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-caveat',
  weight: ['500', '600', '700'],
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
    images: ['/images/hero-couple.png'],
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#fdf1f8',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${nunito.variable} ${caveat.variable} bg-background`}>
      <body className="min-h-dvh font-sans antialiased">
        <AppProvider>{children}</AppProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
