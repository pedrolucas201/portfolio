import { useEffect, useState } from 'react'
import type { Content } from '../content'
import { careerUptime } from '../lib/uptime'
import { Icon } from './Icon'

// Tela limpa mora na barra fixa (não flutua): sempre à vista sem cobrir conteúdo. Na tela limpa vira "voltar".
type Props = { c: Content; onPalette: () => void; onLang: () => void; clean: boolean; onClean: () => void }

export function TopBar({ c, onPalette, onLang, clean, onClean }: Props) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const time = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Recife', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now)

  return (
    <div className="flex items-center gap-3 whitespace-nowrap border-b border-line bg-bg/80 px-4 py-2.5 font-mono text-[11px] text-muted backdrop-blur">
      <span className="flex items-center gap-1.5 text-accent">
        <span aria-hidden className="size-1.5 animate-pulse-ring rounded-full bg-accent" />
        uptime {careerUptime(now)}
      </span>
      <span className="hidden sm:inline">· {c.ui.top.since}</span>
      <span className="ml-auto hidden tabular-nums sm:inline">
        {c.ui.top.local}{' '}
        {time}
      </span>
      <button type="button" onClick={onLang} className="ml-auto min-h-8 rounded border border-line px-3 hover:text-fg sm:ml-0 lg:hidden">
        {c.ui.switchLang}
      </button>
      <button
        type="button"
        // O Safari não foca botão tocado: sem isto, fechar o menu não devolve o foco pra cá.
        onClick={(e) => {
          e.currentTarget.focus()
          onPalette()
        }}
        className="min-h-8 rounded border border-accent/50 px-3 text-accent hover:bg-accent/15 lg:hidden"
      >
        {c.ui.top.menu}
      </button>
      <button
        type="button"
        aria-pressed={clean}
        aria-label={clean ? c.ui.clean.back : c.ui.clean.button}
        onClick={onClean}
        // No celular o botão só aparece pra voltar: lá o destaque da barra é o menu.
        className={`${clean ? 'inline-flex' : 'hidden lg:inline-flex'} items-center gap-1.5 rounded border px-2 py-0.5 lowercase transition-colors ${
          clean ? 'border-accent bg-accent text-bg hover:bg-accent/85' : 'border-accent/50 text-accent hover:bg-accent/15'
        }`}
      >
        <Icon name="eye" className="size-3.5" />
        {clean ? c.ui.clean.back : c.ui.clean.button}
      </button>
    </div>
  )
}
