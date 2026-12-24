import { ACTIVITY_REPOS, type Content } from '../content'
import snapshot from '../github-snapshot.json'
import type { Activity } from '../activity'
import { ActivityChart } from './ActivityChart'
import { Section } from './Section'

type RepoActivity = {
  private: boolean
  total: number
  capped: boolean
  lastDate: string | null
  recent: { date: string; message?: string; url?: string }[]
}

const repos = (snapshot as { repos?: Record<string, RepoActivity> }).repos ?? {}
// Card → aba do serviço no site. pierfans/invo são somas de vários repos de cliente (ver github-snapshot.mjs).
const SERVICE_OF: Record<string, string> = {
  pierfans: 'pierfans',
  invo: 'invo',
  lacarne: 'lacarne',
  galeteria: 'galeteria',
  limapaz: 'limapaz',
  dashunlock: 'dashunlock',
  'gas-manager': 'gas',
  portfolio: 'portfolio',
}

type Props = { c: Content; lang: string; onOpen: (id: string) => void; activity: Activity | null }

// "Agora" lido do git (retrato do build), mais o que não aparece em commit.
export function NowPage({ c, lang, onOpen, activity }: Props) {
  const p = c.ui.nowPage
  // Em inglês, 12/08 é ambíguo: o mês vai por extenso.
  const fmt = new Intl.DateTimeFormat(lang, { day: '2-digit', month: lang === 'en' ? 'short' : '2-digit' })
  const services = [...c.work, ...c.projects]
  const cards = ['pierfans', 'invo', 'lacarne', 'galeteria', 'limapaz', ...ACTIVITY_REPOS]
    .filter((r) => repos[r]?.lastDate)
    .map((r) => ({ repo: r, a: repos[r], service: services.find((s) => s.id === SERVICE_OF[r]) }))
    .sort((x, y) => y.a.lastDate!.localeCompare(x.a.lastDate!))

  return (
    <Section id="now" title={c.ui.nav.now}>
      <div className="rounded-2xl border border-line bg-panel/80 p-4 backdrop-blur sm:p-5">
        <h3 className="font-semibold">{p.title}</h3>
        <p className="mt-0.5 text-sm text-muted">{p.subtitle}</p>

        <div className="mt-4">
          <ActivityChart activity={activity} labels={c.ui.activity} lang={lang} />
        </div>

        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {cards.map(({ repo, a, service }) => {
            const name = service ? service.name.split(' · ')[0] : repo
            const head = (
              <span className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                <span className="font-semibold">{name}</span>
                {/* Data, não "há X dias": o retrato é do build e a página pode ser lida semanas depois. */}
                <span className="font-mono text-[11px] whitespace-nowrap text-muted">
                  {a.total}
                  {a.capped ? '+' : ''} {p.commits} · {p.last} {fmt.format(new Date(a.lastDate!))}
                </span>
              </span>
            )
            return (
              <li key={repo} className="rounded-xl border border-line bg-bg/50 p-3 transition-colors hover:border-accent/40">
                {service ? (
                  <button type="button" onClick={() => onOpen(service.id)} className="w-full text-left hover:text-accent">
                    {head}
                  </button>
                ) : (
                  head
                )}
                {a.private ? (
                  <p className="mt-1.5 font-mono text-[12px] text-muted">{p.private}</p>
                ) : (
                  <ul className="mt-2.5 space-y-1 font-mono text-[12px]">
                    {a.recent.map((r) => (
                      <li key={r.url} className="grid grid-cols-[3rem_1fr] gap-2">
                        <span className="text-accent">{fmt.format(new Date(r.date))}</span>
                        <a href={r.url} className="truncate text-fg/85 hover:text-accent">
                          {r.message}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </Section>
  )
}
