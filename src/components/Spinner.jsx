import { SpinnerIcon } from './Icons'

export default function Spinner({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-10 text-sm text-muted ${className}`}>
      <SpinnerIcon className="h-5 w-5 text-brand" />
      <span>{label}</span>
    </div>
  )
}

export function InlineSpinner() {
  return <SpinnerIcon className="h-4 w-4" />
}
