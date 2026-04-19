import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { Briefcase } from 'lucide-react'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const role = user?.user_metadata?.role || 'employee'

  const roleLinks: Record<string, { href: string; label: string }[]> = {
    employee: [
      { href: '/jobs', label: 'Browse Jobs' },
      { href: '/employee', label: 'Dashboard' },
      { href: '/employee/applications', label: 'Applications' },
      { href: '/employee/profile', label: 'Profile' },
    ],
    employer: [
      { href: '/employer', label: 'Dashboard' },
      { href: '/employer/jobs', label: 'My Jobs' },
      { href: '/employer/pipeline', label: 'Pipeline' },
      { href: '/employer/profile', label: 'Company' },
    ],
    admin: [
      { href: '/admin', label: 'Dashboard' },
      { href: '/admin/users', label: 'Users' },
      { href: '/admin/moderation', label: 'Moderation' },
      { href: '/admin/analytics', label: 'Analytics' },
    ],
  }

  const links = roleLinks[role] || roleLinks.employee

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Briefcase size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">NavaUdyog</span>
        </Link>

        <nav className="flex items-center gap-1">
          {user ? (
            <>
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hidden sm:block text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <form action="/auth/signout" method="post" className="ml-2">
                <button className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/jobs" className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                Browse Jobs
              </Link>
              <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
