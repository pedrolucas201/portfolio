import { useEffect } from 'react'
import { Icon, type IconName } from './Icon'

export type Tab = { id: string; label: string; icon: IconName }

type Props = {
  tabs: Tab[]
  active: string
  onSelect: (id: string) => void
  onClose: (id: string) => void
  closeLabel: string
  ariaLabel: string
}

// Barra de abas abertas. É navegação (cada aba é uma "página" com #hash próprio), por isso nav + aria-current
// em vez de tablist: o botão de fechar dentro de um tablist não é válido pra leitor de tela.
export function TabBar({ tabs, active, onSelect, onClose, closeLabel, ariaLabel }: Props) {
  // No celular a barra rola: a aba aberta por link ou pelo menu precisa aparecer.
  useEffect(() => {
    document.getElementById(`tab-${active}`)?.parentElement?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
  }, [active])

  return (
    <nav aria-label={ariaLabel} className="flex items-end border-b border-line bg-bg/85 backdrop-blur">
      <ul className="flex min-w-0 flex-1 gap-1 overflow-x-auto px-2 pt-2 [scrollbar-width:none]">
        {tabs.map((t) => {
          const selected = t.id === active
          return (
            <li
              key={t.id}
              className={`group flex shrink-0 items-center rounded-t-lg border border-b-0 text-[13px] transition-colors ${
                selected ? 'border-line bg-panel text-fg' : 'border-transparent text-muted hover:bg-panel/60 hover:text-fg'
              }`}
            >
              <button
                type="button"
                id={`tab-${t.id}`}
                aria-current={selected ? 'page' : undefined}
                onClick={() => onSelect(t.id)}
                className={`flex items-center gap-2 py-1.5 pl-3 lowercase pointer-coarse:py-3 ${selected ? 'pr-1' : 'pr-1 pointer-coarse:pr-3'}`}
              >
                <span className={selected ? 'text-accent' : ''}>
                  <Icon name={t.icon} className="size-3.5" />
                </span>
                {t.label}
              </button>
              {tabs.length > 1 && (
                <button
                  type="button"
                  aria-label={`${closeLabel} ${t.label}`}
                  onClick={() => onClose(t.id)}
                  className={`mr-1 grid size-6 place-items-center rounded text-[12px] leading-none hover:bg-line hover:text-fg ${
                    // No toque não existe hover: o × invisível fechava a aba sem querer.
                    selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus:opacity-100 pointer-coarse:hidden'
                  }`}
                >
                  ×
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
