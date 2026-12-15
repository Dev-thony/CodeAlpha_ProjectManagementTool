import { useQuery } from '@tanstack/react-query'
import { CircleCheck, RefreshCw } from 'lucide-react'
import { getApiOrigin } from '@/app/env'
import { ErrorState, LoadingState } from '@/components/Status'
import { checkHealth } from './api'

export function Welcome() {
  const apiOrigin = getApiOrigin()
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['health', apiOrigin],
    queryFn: ({ signal }) => checkHealth(apiOrigin, signal),
    networkMode: 'always',
    retry: false,
    refetchInterval: 15_000,
  })

  return (
    <>
      <p className="mb-3 text-sm font-semibold text-teal-800">Development codename</p>
      <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">TaskFlow</h1>
      <p className="mt-4 text-lg text-slate-700">Workspace initialization · Phase 0</p>

      <section
        aria-labelledby="backend-heading"
        className="mt-10 max-w-2xl rounded-xl border border-slate-200 bg-white p-5 sm:p-7"
      >
        <h2 id="backend-heading" className="mb-4 text-xl font-semibold">
          Backend connectivity
        </h2>
        <div role="status" aria-atomic="true">
          {isPending && <LoadingState label="Checking the API…" />}
          {isError && (
            <ErrorState
              title="Backend unavailable"
              detail="The health check failed. Check the API server and try again."
            />
          )}
          {data && !isError && (
            <div>
              <p className="flex items-center gap-2 font-semibold text-teal-800">
                <CircleCheck aria-hidden="true" className="size-4" />
                Backend reachable
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {data.service} responded at <time dateTime={data.timestamp}>{data.timestamp}</time>.
              </p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium hover:bg-slate-100 disabled:cursor-wait disabled:opacity-70"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          {isFetching ? 'Checking…' : 'Check again'}
        </button>
      </section>
    </>
  )
}
