import { useState } from 'react'
import { initials } from '../utils/format'

const sizes = {
  xs: 'h-8 w-8 text-[11px]',
  sm: 'h-10 w-10 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
}

/**
 * Renders the user photo with a graceful initials fallback
 * (the preview sandbox blocks remote images, so the fallback matters).
 */
export default function Avatar({ user, size = 'sm', className = '', ring = false }) {
  const [broken, setBroken] = useState(false)
  const name = user?.name || user?.username || 'Unknown'
  const photo = user?.photo

  const shell = `flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-light font-semibold text-brand ${
    sizes[size] || sizes.sm
  } ${ring ? 'ring-2 ring-white' : ''} ${className}`

  if (!photo || broken) {
    return (
      <span className={shell} title={name}>
        {initials(name)}
      </span>
    )
  }

  return (
    <img
      src={photo}
      alt={name}
      loading="lazy"
      onError={() => setBroken(true)}
      className={`${shell} object-cover`}
    />
  )
}
