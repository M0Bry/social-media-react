/** "3 minutes ago" style formatting for ISO dates coming from the API. */
export function timeAgo(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const seconds = Math.round((Date.now() - date.getTime()) / 1000)

  if (Number.isNaN(seconds)) return ''
  if (seconds < 45) return 'just now'

  const units = [
    { limit: 60, div: 1, name: 'second' },
    { limit: 3600, div: 60, name: 'minute' },
    { limit: 86400, div: 3600, name: 'hour' },
    { limit: 604800, div: 86400, name: 'day' },
    { limit: 2629800, div: 604800, name: 'week' },
    { limit: 31557600, div: 2629800, name: 'month' },
  ]

  for (const unit of units) {
    if (seconds < unit.limit) {
      const value = Math.floor(seconds / unit.div)
      return `${value} ${unit.name}${value === 1 ? '' : 's'} ago`
    }
  }

  const years = Math.floor(seconds / 31557600)
  return `${years} year${years === 1 ? '' : 's'} ago`
}

/** Full date, e.g. "Dec 25, 2026". */
export function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/** Initials for avatar fallbacks. */
export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts.at(-1)[0]).toUpperCase()
}

/** "only_me" -> "Only me" */
export function prettyPrivacy(value = 'public') {
  return value.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}

export const PASSWORD_RULE = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/

export function passwordError(password = '') {
  if (!password) return 'Password is required.'
  if (!PASSWORD_RULE.test(password))
    return 'At least 8 characters with an uppercase, a lowercase, a number and a special character (#?!@$%^&*-).'
  return ''
}
