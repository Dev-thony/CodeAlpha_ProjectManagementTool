import { CircleAlert, LoaderCircle } from 'lucide-react'

export function LoadingState({ label }: { label: string }) {
  return (
    <p className="flex items-center gap-2 font-medium text-slate-700">
      <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
      {label}
    </p>
  )
}

export function ErrorState({ title, detail }: { title: string; detail: string }) {
  return (
    <div>
      <p className="flex items-center gap-2 font-semibold text-red-800">
        <CircleAlert aria-hidden="true" className="size-4" />
        {title}
      </p>
      <p className="mt-1 text-sm text-slate-700">{detail}</p>
    </div>
  )
}
