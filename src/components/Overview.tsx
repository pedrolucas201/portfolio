import type { Content } from '../content'
import { contactIcon } from '../lib/contact'
import { whatsapp } from '../lib/request'
import { Dotted } from './Dotted'
import { DownloadIcon } from './DownloadIcon'
import { Icon } from './Icon'
import { Odometer } from './Odometer'

const action = 'inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold whitespace-nowrap sm:flex-none sm:px-4'

// roll: primeira visita da sessão (tem abertura); ready: a abertura fechou.
// asOf: data do retrato dos commits (o número envelhece até o próximo deploy).
// privateCommits: soma dos repositórios privados, já formatada; vai rotulada na nota, separada do número público.
type Props = { c: Content; commits: number | null; privateCommits: string; asOf: string; roll: boolean; ready: boolean }

// Perfil + "sobre" (trajetória, hoje, o que busca) + indicadores. O essencial dos primeiros 30 s está aqui.
export function Overview({ c, commits, privateCommits, asOf, roll, ready }: Props) {
  const all = [...c.work, ...c.projects]
  const kpis: [string, string | number, string?][] = [
    [c.ui.kpi.operational, all.filter((s) => s.status === 'ok').length],
    [c.ui.kpi.commits, commits ?? '…', `+${privateCommits} ${c.ui.kpi.private} · ${c.ui.activity.snapshot} ${asOf}`],
    [c.incidents.length === 1 ? c.ui.kpi.incident : c.ui.kpi.incidents, c.incidents.length],
    [c.ui.kpi.stack, c.stack.prod.length],
  ]

  return (
    <div className="grid gap-4">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-panel/80 p-4 backdrop-blur sm:p-6">
        <div aria-hidden className="absolute -top-24 -right-24 size-64 rounded-full bg-accent/10 blur-3xl" />
        {/* Celular: só o nome fica ao lado da foto. Etiqueta e cargo usam a largura toda, senão quebram em três linhas. */}
        <div className="relative grid grid-cols-[auto_1fr] items-center gap-x-4 sm:items-start">
          <p className="col-span-2 mb-4 inline-flex items-center gap-2 justify-self-start rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] text-accent sm:col-span-1 sm:col-start-2 sm:mb-2">
            <span aria-hidden className="size-1.5 shrink-0 animate-pulse-ring rounded-full bg-accent" />
            {c.availability}
          </p>
          <img
            src="/pedro.webp"
            alt=""
            width={64}
            height={64}
            className="size-16 rounded-2xl border border-accent/40 object-cover sm:row-span-3 sm:row-start-1"
          />
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:col-start-2 sm:text-4xl">{c.fullName}</h1>
          <div className="col-span-2 mt-3 sm:col-span-1 sm:col-start-2 sm:mt-1">
            <p className="text-lg leading-snug text-fg/80">
              <Dotted text={c.role} />
            </p>
            <p className="mt-1 text-sm text-muted">{c.location}</p>
          </div>
        </div>
        {/* Duas ações em destaque; os contatos são links simples, numa linha só. */}
        <nav aria-label={c.ui.contactNav} className="relative mt-5 flex flex-wrap items-center gap-x-7 gap-y-1">
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <a href={c.cv.href} download className={`${action} bg-accent text-bg hover:bg-accent/85`}>
              <DownloadIcon />
              {c.cv.label}
            </a>
            <a href={whatsapp(c.ui.cta.hello)} target="_blank" rel="noreferrer" className={`${action} border border-accent/60 text-accent hover:bg-accent/15`}>
              <Icon name="chat" className="size-4" />
              WhatsApp
            </a>
          </div>
          <ul className="flex w-full justify-between sm:w-auto sm:gap-7">
            {c.contacts.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-fg/90 hover:text-accent">
                  <Icon name={contactIcon(l.href)} className="size-4 text-muted" />
                  {l.href.startsWith('mailto:') ? (
                    <>
                      <span className="sm:hidden">{c.ui.cta.email}</span>
                      <span className="hidden sm:inline">{l.label}</span>
                    </>
                  ) : (
                    l.label
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* Segundo público: dono de negócio, que não procura vaga nem lê stack. */}
        <p className="relative mt-4 border-t border-line pt-3 text-sm leading-relaxed text-fg/90">
          {c.business}{' '}
          <a href="#projects" className="py-1 font-semibold whitespace-nowrap text-accent underline underline-offset-4 hover:text-fg">
            {c.ui.cta.projects}
          </a>
        </p>
      </div>

      {/* Sobre: quem é, antes dos números. */}
      <div className="grid gap-3 md:grid-cols-3">
        {c.about.map((a, i) => (
          <section
            key={a.title}
            aria-label={a.title}
            className="animate-rise rounded-xl border border-line bg-panel/80 p-4 backdrop-blur"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <h2 className="mb-2 font-mono text-[11px] tracking-widest text-accent uppercase">{a.title}</h2>
            <p className="text-sm leading-relaxed text-fg/90">{a.text}</p>
          </section>
        ))}
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map(([label, value, note], i) => (
          <div
            key={label}
            className="animate-rise rounded-xl border border-line bg-panel/80 p-4 backdrop-blur"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <dd className="font-mono text-2xl font-semibold text-accent tabular-nums">
              {roll && typeof value === 'number' ? <Odometer value={value} ready={ready} /> : value}
            </dd>
            <dt className="mt-1 text-xs text-muted">
              {label}
              {note && (
                <span className="block text-[11px] text-muted/80">
                  <Dotted text={note} />
                </span>
              )}
            </dt>
          </div>
        ))}
      </dl>
    </div>
  )
}
