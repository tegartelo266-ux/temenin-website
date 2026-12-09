import { createContext, useContext, useEffect, type ReactNode } from 'react'

export type Ctx = {
  go: (path: string) => void
  toast: (msg: string) => void
  openTalent: (id: string) => void
  route: string
}
export const AppCtx = createContext<Ctx>(null as never)
export const useApp = () => useContext(AppCtx)

const paths: Record<string, ReactNode> = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>,
  pin: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  cal: <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 3v4M15 3v4" /></>,
  ruler: <><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  chat: <path d="M4 5h16v11H9l-5 4V5Z" />,
  send: <path d="M4 12 20 4l-4 16-4-7-8-1Z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  check: <path d="m5 12 5 5 9-10" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m14 6 4 4" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3" /><path d="m6 7 1 13h10l1-13" /><path d="M10 11v5M14 11v5" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><path d="M16.5 7.5a3 3 0 0 1 0 6M17 14c2.7 0 4.5 2 4.5 5" /></>,
  inbox: <><path d="M4 5h16v14H4z" /><path d="m4 13 4-3 4 4 4-4 4 3" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  home: <><path d="m4 11 8-7 8 7" /><path d="M6 10v10h12V10" /></>,
}

export function Icon({ n, size = 14, className = '' }: { n: keyof typeof paths; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {paths[n]}
    </svg>
  )
}

export function Modal({ onClose, children, wide }: { onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = prev
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 animate-fade sm:p-4" onMouseDown={onClose} style={{ background: 'rgba(16,22,36,.55)', backdropFilter: 'blur(3px)' }}>
      <div role="dialog" aria-modal onMouseDown={(e) => e.stopPropagation()} className={`relative max-h-[90dvh] w-full overflow-auto rounded-2xl bg-white shadow-2xl animate-pop ${wide ? 'max-w-[864px]' : 'max-w-[440px]'}`}>
        <button onClick={onClose} aria-label="Tutup" className="absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-white/90 text-ink shadow transition hover:scale-110 hover:bg-white">
          <Icon n="close" size={16} />
        </button>
        {children}
      </div>
    </div>
  )
}

export function Btn({ variant = 'solid', className = '', ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'solid' | 'outline' }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-full text-[12px] font-semibold transition active:scale-95 disabled:opacity-50 disabled:pointer-events-none'
  const v = variant === 'solid' ? 'bg-brand text-white hover:bg-brand-dark shadow-sm hover:shadow-md' : 'border border-[#ff7597] bg-white text-brand hover:bg-brand-soft'
  return <button {...p} className={`${base} ${v} ${className}`} />
}
