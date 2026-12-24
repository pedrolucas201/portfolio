import { useEffect, useState } from 'react'
import type { Content, Service } from '../content'

// Medição do vigia (github.com/pedrolucas201/vigia): programa em Go que roda a cada 15 min e publica este arquivo.
export const STATUS_URL = 'https://raw.githubusercontent.com/pedrolucas201/vigia/dados/status.json'
// Medição velha não prova nada: passou de 1 h, o card volta ao status escrito em content.ts.
const FRESH_MS = 60 * 60_000

export type Measure = { ok: boolean; min: number; pct: number; days: number }
export type Measured = Service & { measure?: Measure }

type Raw = { medido_em?: string; servicos?: { id: string; ok: boolean; dias?: { medicoes: number; ok: number }[] }[] } | null

export function readStatus(data: unknown, now: number): Record<string, Measure> {
  const raw = data as Raw
  const age = now - Date.parse(raw?.medido_em ?? '')
  if (!(Math.abs(age) < FRESH_MS) || !Array.isArray(raw?.servicos)) return {}
  return Object.fromEntries(
    raw.servicos.map((s) => {
      const days = s.dias ?? []
      const total = days.reduce((n, d) => n + d.medicoes, 0)
      const up = days.reduce((n, d) => n + d.ok, 0)
      // Arredonda pra baixo: 99,96% não pode virar 100%.
      const pct = total ? Math.floor((up / total) * 1000) / 10 : 0
      return [s.id, { ok: s.ok === true, min: Math.max(0, Math.round(age / 60_000)), pct, days: days.length }]
    }),
  )
}

// A medição vence o status escrito. Pausado que não responde fica como está: foi parado, não caiu.
export function withMeasures(c: Content, measures: Record<string, Measure>): Content {
  const projects: Measured[] = c.projects.map((s) => {
    const measure = measures[s.id]
    if (!measure || (s.status === 'paused' && !measure.ok)) return s
    return { ...s, measure, status: measure.ok ? 'ok' : 'off' }
  })
  return { ...c, projects }
}

export function useMeasures(): Record<string, Measure> {
  const [measures, setMeasures] = useState<Record<string, Measure>>({})
  useEffect(() => {
    const ctl = new AbortController()
    fetch(STATUS_URL, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setMeasures(readStatus(d, Date.now())))
      .catch(() => {}) // sem medição, vale o status escrito
    return () => ctl.abort()
  }, [])
  return measures
}
