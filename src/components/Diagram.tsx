import type { CSSProperties } from 'react'
import type { Diagram as DiagramData } from '../content'

// Quadro estreito (celular, card em duas colunas): o fluxo desce em vez de ir pro lado, senão as caixas saem da moldura.
const spot = 'absolute top-(--x) left-(--y) -translate-x-1/2 -translate-y-1/2 @min-[26rem]:top-(--y) @min-[26rem]:left-(--x)'
const pos = (x: number, y: number) => ({ '--x': `${x}%`, '--y': `${y}%` }) as CSSProperties

// Diagrama de fluxo em SVG puro: nós em % do quadro, arestas com "tráfego" animado.
export function Diagram({ data, title }: { data: DiagramData; title: string }) {
  const at = (id: string) => data.nodes.find((n) => n.id === id)!
  return (
    <figure className="@container mt-4">
      <figcaption className="mb-2 font-mono text-[11px] tracking-widest text-muted uppercase">{title}</figcaption>
      <div className="relative h-64 rounded-lg border border-line bg-bg/60 @min-[26rem]:h-44">
        {[true, false].map((down) => (
          <svg key={String(down)} className={`absolute inset-0 size-full ${down ? '@min-[26rem]:hidden' : 'hidden @min-[26rem]:block'}`} aria-hidden>
            {data.edges.map((e) => {
              const [a, b] = [at(e.from), at(e.to)].map((n) => (down ? { x: n.y, y: n.x } : n))
              const line = { x1: `${a.x}%`, y1: `${a.y}%`, x2: `${b.x}%`, y2: `${b.y}%` }
              return (
                <g key={e.from + e.to}>
                  <line {...line} stroke="var(--color-line)" strokeWidth={2} />
                  <line {...line} className="flow" stroke="var(--color-accent)" strokeWidth={1.5} />
                </g>
              )
            })}
          </svg>
        ))}
        {data.edges
          .filter((e) => e.label)
          .map((e) => {
            const a = at(e.from)
            const b = at(e.to)
            return (
              <span
                key={`l-${e.from}-${e.to}`}
                className={`${spot} rounded bg-panel px-1.5 font-mono text-[10px] text-warn`}
                style={pos((a.x + b.x) / 2, (a.y + b.y) / 2)}
              >
                {e.label}
              </span>
            )
          })}
        <ul>
          {data.nodes.map((n) => (
            <li
              key={n.id}
              className={`${spot} w-max max-w-28 rounded-md border border-line bg-panel-2 px-2 py-1 text-center font-mono text-[11px] leading-tight text-fg shadow-lg shadow-black/40`}
              style={pos(n.x, n.y)}
            >
              {n.label}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}
