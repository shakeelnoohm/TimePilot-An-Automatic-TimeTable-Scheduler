import clsx from 'clsx'

interface BadgeProps {
  label: string
  color?: string
  size?: 'sm' | 'md'
}

export default function Badge({ label, color = 'bg-blue-100 text-blue-700', size = 'sm' }: BadgeProps) {
  return (
    <span className={clsx('inline-flex items-center rounded-full font-medium', color, size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm')}>
      {label}
    </span>
  )
}
