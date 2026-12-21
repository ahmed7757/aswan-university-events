import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Icon({
  icon: Lucide,
  size = 20,
  className,
  label,
}: {
  icon: LucideIcon
  size?: number
  className?: string
  label?: string
}) {
  return (
    <Lucide
      width={size}
      height={size}
      strokeWidth={1.75}
      className={cn(className)}
      {...(label
        ? { role: 'img', 'aria-label': label }
        : { 'aria-hidden': true, focusable: false })}
    />
  )
}
