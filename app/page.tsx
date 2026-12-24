import { Features } from '@/components/landing/Features'
import { Hero } from '@/components/landing/Hero'
import { LandingFooter } from '@/components/landing/LandingFooter'
import { LandingNav } from '@/components/landing/LandingNav'

export default function LandingPage() {
  return (
    <div className="auth-canvas min-h-dvh">
      <LandingNav />
      <main>
        <Hero />
        <div className="bg-background">
          <Features />
        </div>
      </main>
      <LandingFooter />
    </div>
  )
}
