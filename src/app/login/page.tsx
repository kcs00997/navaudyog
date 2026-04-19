import Link from 'next/link'
import { LoginForm } from './LoginForm'

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-slate-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white px-6 py-12 shadow sm:rounded-lg sm:px-12 border border-slate-200">
          <h2 className="mb-10 text-center text-2xl font-bold leading-9 tracking-tight text-slate-900">
            Sign in to your account
          </h2>
          <LoginForm />
          <p className="mt-10 text-center text-sm text-slate-500">
            Not a member?{' '}
            <Link href="/signup" className="font-semibold leading-6 text-blue-600 hover:text-blue-500 transition-colors">
              Sign up now
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
