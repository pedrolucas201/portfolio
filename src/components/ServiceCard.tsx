import { useState } from 'react'
import type { Content } from '../content'
import type { Measured } from '../lib/status'
import { Diagram } from './Diagram'
import { Dotted } from './Dotted'
import { Icon } from './Icon'
import { StatusDot } from './StatusDot'

type Props = { service: Measured; ui: Content['ui']; defaultOpen?: boolean }

const action =
  'inline-flex min-h-9 items-center gap-1.5 rounded-md border border-line bg-bg/60 px-2.5 text-[12px] font-medium hover:border-accent hover:text-accent'

export function ServiceCard({ service: s, ui, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = `svc-${s.id}`
  const expandable = Boolean(s.diagram || s.highlights)
  const m = s.measure
  const actions = [
    [s.architecture, ui.service.fullArchitecture],
    [s.live, ui.service.live],
    ...(s.links ?? []).map((l) => [l.href, ui.service.code]),
  ].filter(([href]) => href)

  const head = (
    <>
      <span className="flex w-full items-center justify-between gap-3">
        <span className="font-semibold">{s.name}</span>
        {/* Emprego que acabou não é serviço fora do ar: mostra só o período. */}
        {s.status !== 'ended' && <StatusDot status={s.status} label={ui.statusLabel[s.status]} />}
      </span>
      {(s.role || s.period) && (
        <span className="text-sm text-balance text-muted">
          <Dotted text={[s.role, s.period].filter(Boolean).join(' · ')} />
        </span>
      )}
      {m && (
        <span className="font-mono text-[11px] text-muted">
          {ui.service.measured
            .replace('{min}', String(m.min))
            .replace('{pct}', m.pct.toLocaleString(ui.switchLang === 'EN' ? 'pt-BR' : 'en'))
            .replace('{days}', String(m.days))}
        </span>
      )}
      <span className="mt-1 text-sm leading-relaxed text-fg/90">{s.summary}</span>
    </>
  )
  const headClass = 'flex w-full flex-col gap-1 p-4 pb-2 text-left'

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-line bg-panel/80 backdrop-blur transition-colors hover:border-accent/40">
      {/* A foto repete o link "ver no ar" logo abaixo: fora do teclado e do leitor de tela pra não ler duas vezes. */}
      {s.shot && (
        <a href={s.live} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" className="block border-b border-line">
          <img src={s.shot} alt="" width={960} height={540} loading="lazy" className="aspect-video w-full object-cover object-top" />
        </a>
      )}
      {expandable ? (
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)} className={headClass}>
          {head}
        </button>
      ) : (
        <div className={headClass}>{head}</div>
      )}

      {/* Rodapé fora do botão: link não pode ficar aninhado dentro de outro botão. */}
      <div className="mt-auto flex flex-wrap items-center gap-1.5 px-4 pb-4">
        {s.stack.map((t) => (
          <span key={t} className="rounded border border-line bg-bg/60 px-1.5 py-0.5 font-mono text-[11px] text-muted">
            {t}
          </span>
        ))}
        <span className="mt-1 flex w-full items-center justify-between gap-2 empty:hidden sm:mt-0 sm:ml-auto sm:w-auto">
          {actions.map(([href, label]) => (
            <a key={href} href={href} target="_blank" rel="noreferrer" className={action}>
              {label}
              <Icon name="external" className="size-3.5" />
            </a>
          ))}
          {expandable && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen(!open)}
              className="-mr-1.5 ml-auto min-h-9 rounded-md px-1.5 font-mono text-[11px] text-accent hover:bg-accent/10"
            >
              {open ? `− ${ui.service.close}` : `+ ${ui.service.open}`}
            </button>
          )}
        </span>
      </div>

      {open && expandable && (
        <div id={panelId} className="animate-rise border-t border-line px-4 pb-4">
          {s.highlights && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-fg/90 marker:text-accent">
              {s.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          {s.diagram && <Diagram data={s.diagram} title={ui.service.architecture} />}
        </div>
      )}
    </li>
  )
}
