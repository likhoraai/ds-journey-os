import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border bg-[var(--surface)] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}>
      {children}
    </div>
  )
}

export function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold leading-tight">{title}</h2>
        {sub ? <p className="mt-0.5 text-sm text-[var(--muted)]">{sub}</p> : null}
      </div>
      {right}
    </div>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'blue' | 'green' | 'amber' | 'red' | 'purple' }) {
  const tones: Record<string, string> = {
    neutral: 'bg-[var(--surface-muted)] text-[var(--muted)]',
    blue: 'bg-[var(--accent-soft)] text-[var(--accent)]',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    red: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
    purple: 'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  }
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
}

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)] ${className}`}>
      <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed bg-[var(--surface)] p-8 text-center">
      <p className="font-medium">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-[var(--muted)]">{body}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  )
}

export function Btn({ children, onClick, variant = 'primary', type = 'button', className = '' }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'outline' | 'danger'; type?: 'button' | 'submit'; className?: string
}) {
  const styles = {
    primary: 'bg-[var(--accent)] text-white hover:opacity-90',
    ghost: 'hover:bg-[var(--surface-muted)] text-[var(--text)]',
    outline: 'border hover:bg-[var(--surface-muted)]',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  } as const
  return (
    <button type={type} onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${styles[variant]} ${className}`}>
      {children}
    </button>
  )
}

export const inputCls = 'w-full rounded-lg border bg-[var(--surface)] px-3 py-2 text-sm placeholder:text-[var(--muted)]'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-[var(--muted)]">{label}</span>
      {children}
    </label>
  )
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card>
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {sub ? <p className="mt-0.5 text-xs text-[var(--muted)]">{sub}</p> : null}
    </Card>
  )
}

export function Crumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="mb-3 flex flex-wrap items-center gap-1 text-xs text-[var(--muted)]" aria-label="Breadcrumb">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 ? <span>/</span> : null}
          {it.to ? <Link to={it.to} className="hover:text-[var(--accent)]">{it.label}</Link> : <span className="text-[var(--text)]">{it.label}</span>}
        </span>
      ))}
    </nav>
  )
}
