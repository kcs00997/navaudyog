import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-white pb-24 pt-32 sm:pt-40 lg:pb-32 flex-1 flex flex-col justify-center items-center">
        <div className="absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-blue-50 to-white" />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="mx-auto max-w-4xl font-extrabold tracking-tight text-slate-900 text-5xl sm:text-7xl">
            Find the work that <span className="text-blue-600">works for you.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg tracking-tight text-slate-600 sm:text-xl">
            NavaUdyog is the premier job portal connecting top talent with industry-leading companies.
            Build your profile, discover opportunities, and accelerate your career.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link
              href="/signup"
              className="flex items-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:scale-105"
            >
              Get Started <ArrowRight size={16} />
            </Link>
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 transition-all hover:bg-slate-50"
            >
              Post a Job
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full bg-slate-50 py-24 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Everything you need to hire and get hired</h2>
          </div>
          <div className="mx-auto mt-16 max-w-5xl sm:mt-20 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              {[
                {
                  title: 'For Employees',
                  description: 'Create a stunning profile, upload your resume, and apply to top companies with a single click.',
                },
                {
                  title: 'For Employers',
                  description: 'Post jobs quickly, manage applicants through our Kanban board, and find the perfect candidate.',
                },
                {
                  title: 'Verified Opportunities',
                  description: 'Every job posting is moderated to ensure a high-quality ecosystem for all users.',
                },
              ].map((feature) => (
                <div key={feature.title} className="flex flex-col items-center text-center rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 transition-all hover:shadow-md hover:-translate-y-1">
                  <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-slate-900">
                    <CheckCircle2 className="h-5 w-5 flex-none text-blue-600" aria-hidden="true" />
                    {feature.title}
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-slate-600">
                    <p className="flex-auto">{feature.description}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  )
}
