import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { Shell } from '@/components/Shell'
import { Welcome } from '@/features/health/Welcome'
import { ErrorBoundary } from './ErrorBoundary'

const queryClient = new QueryClient()

function NotFound() {
  return (
    <>
      <h1 className="mb-4 text-3xl font-semibold">Page not found</h1>
      <Link className="font-medium text-teal-800 underline" to="/">
        Return to the workspace check
      </Link>
    </>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Shell>
            <Routes>
              <Route path="/" element={<Welcome />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Shell>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
