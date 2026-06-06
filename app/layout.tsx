import type { Metadata } from 'next'
import { Playfair_Display, Montserrat } from 'next/font/google'
import './globals.css'
import StarField from '@/app/components/StarField'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['400', '500', '600', '700', '800', '900'],
})

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['300', '400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'Mannalon Festival 2026 — Official Voting Portal',
  description:
    'Vote for your favorite candidate in the Mannalon Festival 2026 Beauty Pageant, Cordon, Isabela.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable}`}>
      <body className="min-h-screen bg-pageant-bg text-pageant-text antialiased" suppressHydrationWarning>
        <StarField />
        {children}
      </body>
    </html>
  )
}
