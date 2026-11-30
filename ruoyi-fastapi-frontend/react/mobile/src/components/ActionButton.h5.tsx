import type { ButtonHTMLAttributes } from 'react'

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean
  size?: 'default' | 'mini'
}

// Use a native button on H5 so keyboard activation and disabled semantics
// do not depend on Taro's custom-element attributes or adjacent-button styles.
export default function ActionButton({
  children,
  loading,
  size: _size,
  className,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type="button"
      className={`mobile-action-button ${className || 'flex min-h-11 items-center justify-center rounded-xl bg-gray-100 px-4 text-sm'}`}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          className="button-spinner"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  )
}
