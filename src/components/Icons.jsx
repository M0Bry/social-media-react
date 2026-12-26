/* Small inline SVG icon set (no external icon library needed). */

const base = 'h-5 w-5'

function Svg({ children, className = base, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  )
}

export const HomeIcon = (props) => (
  <Svg {...props}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5.5 9.5V20h13V9.5" />
    <path d="M9.5 20v-5.5h5V20" />
  </Svg>
)

export const UserIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4S18.3 16.4 19.5 20" />
  </Svg>
)

export const LockIcon = (props) => (
  <Svg {...props}>
    <rect x="4.5" y="10.5" width="15" height="9.5" rx="2" />
    <path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" />
  </Svg>
)

export const EditIcon = (props) => (
  <Svg {...props}>
    <path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z" />
    <path d="M13.5 6.5 17.5 10.5" />
  </Svg>
)

export const TrashIcon = (props) => (
  <Svg {...props}>
    <path d="M4.5 7h15" />
    <path d="M9.5 7V5h5v2" />
    <path d="M6.5 7l.8 12.2A1.8 1.8 0 0 0 9.1 21h5.8a1.8 1.8 0 0 0 1.8-1.8L17.5 7" />
    <path d="M10.5 11v6M13.5 11v6" />
  </Svg>
)

export const CommentIcon = (props) => (
  <Svg {...props}>
    <path d="M20.5 12c0 4.1-3.8 7.4-8.5 7.4-1 0-2-.15-2.9-.43L4.2 20.5l1.3-3.6C4.4 15.6 3.5 13.9 3.5 12c0-4.1 3.8-7.4 8.5-7.4s8.5 3.3 8.5 7.4Z" />
  </Svg>
)

export const HeartIcon = (props) => (
  <Svg {...props}>
    <path d="M12 20s-7.5-4.4-7.5-9.3A4.2 4.2 0 0 1 12 7.9a4.2 4.2 0 0 1 7.5 2.8C19.5 15.6 12 20 12 20Z" />
  </Svg>
)

export const SendIcon = (props) => (
  <Svg {...props}>
    <path d="M4 12 20.5 4.5 15 20.5l-3.4-6.2L4 12Z" />
  </Svg>
)

export const ImageIcon = (props) => (
  <Svg {...props}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M4.5 17.5 10 12.5l4 3.5 2.5-2 2.5 3" />
  </Svg>
)

export const LogoutIcon = (props) => (
  <Svg {...props}>
    <path d="M15 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H15" />
    <path d="M17.5 8.5 21 12l-3.5 3.5" />
    <path d="M10.5 12H21" />
  </Svg>
)

export const ChevronDownIcon = (props) => (
  <Svg {...props}>
    <path d="m6 9.5 6 6 6-6" />
  </Svg>
)

export const DotsIcon = (props) => (
  <Svg {...props}>
    <circle cx="6" cy="12" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="18" cy="12" r="1.3" fill="currentColor" stroke="none" />
  </Svg>
)

export const GlobeIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17" />
    <path d="M12 3.5c2.4 2.3 3.7 5.3 3.7 8.5S14.4 18.2 12 20.5c-2.4-2.3-3.7-5.3-3.7-8.5S9.6 5.8 12 3.5Z" />
  </Svg>
)

export const XIcon = (props) => (
  <Svg {...props}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Svg>
)

export const SpinnerIcon = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={`animate-spin ${className}`} aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" fill="none" />
    <path
      d="M21 12a9 9 0 0 0-9-9"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
)

export const BookmarkIcon = (props) => (
  <Svg {...props}>
    <path d="M6.5 4.5h11a1 1 0 0 1 1 1V20l-6.5-4-6.5 4V5.5a1 1 0 0 1 1-1Z" />
  </Svg>
)

export const RepostIcon = (props) => (
  <Svg {...props}>
    <path d="M4.5 9.5V8a2.5 2.5 0 0 1 2.5-2.5h9L13.5 3" />
    <path d="M19.5 14.5V16a2.5 2.5 0 0 1-2.5 2.5H8L10.5 21" />
  </Svg>
)

export const BellIcon = (props) => (
  <Svg {...props}>
    <path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15L18 15.5Z" />
    <path d="M10 21h4" />
  </Svg>
)

export const CameraIcon = (props) => (
  <Svg {...props}>
    <path d="M4.5 8.5h2.8l1.3-2h6.8l1.3 2h2.8a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-14a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13.5" r="3.2" />
  </Svg>
)

export const CheckIcon = (props) => (
  <Svg {...props}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
)

export const PlusIcon = (props) => (
  <Svg {...props}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
)

export const LogoMark = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <rect width="40" height="40" rx="9" fill="#0a66c2" />
    <path
      d="M11 10.5h9.2c3.6 0 6 2 6 5.3 0 2.4-1.3 4.1-3.5 4.8l4 8.4h-4.4l-3.5-7.8H15v7.8h-4v-18.5Zm4 3.4v4.2h4.6c1.7 0 2.7-.8 2.7-2.1s-1-2.1-2.7-2.1H15Z"
      fill="white"
    />
  </svg>
)
