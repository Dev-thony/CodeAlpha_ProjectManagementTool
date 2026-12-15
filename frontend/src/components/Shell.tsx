import { Layers3 } from 'lucide-react'
import type { ReactNode } from 'react'

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:bg-white focus:p-3"
        href="#main"
      >
        Skip to content
      </a>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-6 py-5 sm:px-10">
          <Layers3 aria-hidden="true" className="size-5 text-teal-800" />
          <span className="text-sm font-semibold text-slate-800">CodeAlpha Task 3</span>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12 sm:px-10 sm:py-20">
        {children}
      </main>
    </div>
  )
}
