import Link from 'next/link'
import MobileMenu from './MobileMenu'

const navLinks = [
  { href: '/', label: 'All Candidates' },
  { href: '/leaderboard', label: 'Leaderboard' },
]

export default function Nav() {
  return (
    <nav className="sticky top-0 z-50 bg-pageant-bg border-b border-gold/20">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="font-heading text-gold text-lg font-bold tracking-widest uppercase hover:text-pageant-text transition-colors"
        >
          Mannalon Festival
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-pageant-muted text-xs font-semibold tracking-widest uppercase hover:text-gold transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <MobileMenu links={navLinks} />
      </div>
    </nav>
  )
}
