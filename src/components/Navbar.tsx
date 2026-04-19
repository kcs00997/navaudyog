import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { Briefcase } from 'lucide-react'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const role = user?.user_metadata?.role || 'employee'

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Briefcase size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">NavaUdyog</span>
        </Link>
        <nav className="flex items-center gap-4">
          {user ? (
            <>
              <Link href={`/${role}`} className="text-sm font-medium text-slate-600 hover:text-slate-900">
                Dashboard
              </Link>
              <Link href={`/${role}/profile`} className="text-sm font-medium text-slate-600 hover:text-slate-900">
                Profile
              </Link>
              <form action="/auth/signout" method="post">
                <button className="text-sm font-medium text-slate-600 hover:text-slate-900">
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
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
