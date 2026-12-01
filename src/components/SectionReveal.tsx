import type { PropsWithChildren } from 'react'

type SectionRevealProps = PropsWithChildren<{ className?: string }>

export function SectionReveal({ children, className = '' }: SectionRevealProps) {
  return <div className={className} data-reveal>{children}</div>
}
