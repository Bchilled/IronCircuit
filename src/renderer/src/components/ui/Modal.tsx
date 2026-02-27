import { ReactNode, useEffect } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}

export default function Modal({ title, onClose, children, wide }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 fade-in" onClick={onClose}>
      <div
        className={`ic-card ${wide ? 'w-[800px]' : 'w-[520px]'} max-h-[85vh] flex flex-col`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-ic-border">
          <h2 className="ic-heading text-ic-gold text-lg tracking-wide">{title}</h2>
          <button onClick={onClose} className="text-ic-muted hover:text-white p-1 rounded hover:bg-ic-border transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 overflow-y-auto scroll-area flex-1">
          {children}
        </div>
      </div>
    </div>
  )
}
