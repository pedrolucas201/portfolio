import { useEffect, useRef, useState } from 'react'

export type Command = { id: string; label: string; hint?: string; keywords?: string; run: () => void }

type Props = { onClose: () => void; commands: Command[]; placeholder: string; empty: string; closeLabel: string }

// Paleta Ctrl+K. Também é o menu no celular. Teclado: ↑ ↓ Enter Esc.
// Montada só quando aberta: cada abertura começa com busca vazia.
// "curriculo" acha "Currículo" e "email" acha "e-mail".
const plain = (s: string) => s.normalize('NFD').replace(/[\p{M}-]/gu, '').toLowerCase()

export function CommandPalette({ onClose, commands, placeholder, empty, closeLabel }: Props) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDivElement>(null)

  const q = plain(query.trim())
  const list = q ? commands.filter((c) => plain(`${c.label} ${c.keywords ?? ''}`).includes(q)) : commands
  const current = Math.min(index, Math.max(0, list.length - 1))

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    // No toque, focar a busca abriria o teclado em cima da lista.
    const touch = window.matchMedia?.('(pointer: coarse)').matches
    ;(touch ? dialog : input).current?.focus()
    return () => previous?.focus()
  }, [])

  const run = (c?: Command) => {
    if (!c) return
    // Antes de fechar: a aba escolhida ocupa a entrada do menu no histórico.
    c.run()
    onClose()
  }

  const move = (step: number) => setIndex((current + step + list.length) % Math.max(1, list.length))
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') return onClose()
    if (e.key === 'Enter') return run(list[current])
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    move(e.key === 'ArrowDown' ? 1 : -1)
  }

  return (
    <div className="fixed inset-0 z-40 grid items-start justify-items-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={placeholder}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKey}
        className="w-full max-w-lg animate-rise overflow-hidden rounded-xl border border-line bg-panel shadow-2xl outline-none shadow-black/70"
      >
        <div className="flex items-center border-b border-line">
          <input
            ref={input}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={list[current] ? `cmd-${list[current].id}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIndex(0)
            }}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent px-4 py-3 font-mono text-base text-ellipsis outline-none lg:text-sm placeholder:text-muted"
          />
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            // Sem isto, o Enter daqui chega no onKey do diálogo e abre o item selecionado.
            onKeyDown={(e) => e.key === 'Enter' && e.stopPropagation()}
            className="grid size-11 shrink-0 place-items-center text-xl leading-none text-fg hover:text-accent lg:hidden"
          >
            ×
          </button>
        </div>
        <ul id="palette-list" role="listbox" className="max-h-[62vh] overflow-y-auto p-1.5 lg:max-h-80">
          {list.length === 0 && <li className="px-3 py-2 text-sm text-muted">{empty}</li>}
          {list.map((c, i) => (
            <li
              key={c.id}
              id={`cmd-${c.id}`}
              role="option"
              aria-selected={i === current}
              onMouseEnter={() => setIndex(i)}
              onClick={() => run(c)}
              className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-3 text-sm lg:py-2 ${
                i === current ? 'bg-accent/10 text-accent' : 'text-fg'
              }`}
            >
              {c.label}
              {c.hint && <span className="font-mono text-[11px] text-muted">{c.hint}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
