import type { ReactNode } from 'react'
import { content, EMAIL, PHONE, type Content, type Lang, type Service } from '../content'
import { contactIcon } from '../lib/contact'
import { Dotted } from './Dotted'
import { DownloadIcon } from './DownloadIcon'
import { Icon } from './Icon'
import { Section } from './Section'

// Currículo dentro do site, no visual do console. Sai do mesmo content.ts que gera o PDF: nunca diverge.
const shortHref = (href: string) => href.replace(/^(mailto:|https?:\/\/(www\.)?)/, '')

function Heading({ children }: { children: ReactNode }) {
  return <h3 className="mt-7 mb-3 font-mono text-[11px] font-semibold tracking-[0.18em] text-accent uppercase">{children}</h3>
}

function Entry({ s }: { s: Service }) {
  const href = s.live ?? s.links?.[0].href
  return (
    <article className="border-b border-line py-4 last:border-0 [h3+&]:pt-0">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="font-semibold">
          {href ? (
            <a href={href} className="inline-flex items-center gap-2 py-1 hover:text-accent">
              {s.name}
              <Icon name="external" className="size-3.5 text-muted" />
            </a>
          ) : (
            s.name
          )}
        </h4>
        {s.period && <span className="font-mono text-[12px] text-muted">{s.period}</span>}
      </header>
      {s.role && <p className="mt-0.5 font-mono text-[12px] text-accent">{s.role}</p>}
      <p className="mt-2 text-sm leading-relaxed text-fg/85">{s.summary}</p>
      {s.highlights && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-fg/85 marker:text-accent">
          {s.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {s.stack.map((t) => (
          <li key={t} className="rounded border border-line bg-bg/60 px-1.5 py-0.5 font-mono text-[11px] text-muted">
            {t}
          </li>
        ))}
      </ul>
    </article>
  )
}

export function CvPage({ c }: { c: Content }) {
  const other: Lang = c.cv.href === content.pt.cv.href ? 'en' : 'pt'
  return (
    <Section id="cv" title={c.ui.nav.cv}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{c.ui.cvPage.subtitle}</p>
        <div className="flex w-full flex-row-reverse gap-2 sm:w-auto sm:flex-row">
          <a
            href={content[other].cv.href}
            download
            className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 font-mono text-[12px] text-muted hover:border-accent hover:text-accent sm:min-h-9 sm:px-3"
          >
            {other.toUpperCase()}
          </a>
          <a
            href={c.cv.href}
            download
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-3 text-sm font-semibold text-bg hover:bg-accent/85 sm:min-h-9"
          >
            <DownloadIcon />
            {c.ui.cvPage.download}
          </a>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-panel/80 p-4 backdrop-blur sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-5 border-b border-line pb-5">
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 sm:items-start">
            <img src="/pedro.webp" alt="" width={64} height={64} className="size-16 rounded-xl border border-accent/40 object-cover sm:row-span-2" />
            <p className="text-2xl leading-tight font-bold tracking-tight text-balance">{c.fullName}</p>
            <div className="col-span-2 mt-3 sm:col-span-1 sm:col-start-2 sm:mt-1">
              <p className="leading-snug font-medium text-accent">
                <Dotted text={c.role} />
              </p>
              <p className="mt-1 flex items-start gap-1.5 font-mono text-[12px] text-muted">
                <Icon name="pin" className="mt-0.5 size-3.5 shrink-0" />
                {c.location}
              </p>
            </div>
          </div>
          <ul className="space-y-1 font-mono text-[12px] text-muted">
            {c.contacts.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="flex items-center gap-2 py-1 hover:text-accent">
                  <Icon name={contactIcon(l.href)} className="size-3.5" />
                  {l.label === EMAIL ? EMAIL : shortHref(l.href)}
                </a>
              </li>
            ))}
            <li>
              <a href={PHONE.href} className="flex items-center gap-2 py-1 hover:text-accent">
                <Icon name="phone" className="size-3.5" />
                {PHONE.label}
              </a>
            </li>
          </ul>
        </div>

        <Heading>{c.ui.cvPage.summary}</Heading>
        <p className="leading-relaxed text-fg/90">{c.summary}</p>
        <p className="mt-1 font-mono text-[12px] text-muted">{c.availability}</p>

        <Heading>{c.ui.cvPage.skills}</Heading>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              [c.ui.stackProd, c.stack.prod],
              [c.ui.stackKnown, c.stack.known],
            ] as const
          ).map(([label, items]) => (
            <div key={label} className="rounded-lg border border-line bg-panel/60 p-3">
              <p className="text-sm font-semibold">{label}</p>
              <p className="mt-1 font-mono text-[12px] leading-relaxed text-muted">{items.join(' · ')}</p>
            </div>
          ))}
        </div>

        <Heading>{c.ui.cvWork}</Heading>
        {c.work.map((s) => (
          <Entry key={s.id} s={s} />
        ))}

        <Heading>{c.ui.projects}</Heading>
        {c.projects.map((s) => (
          <Entry key={s.id} s={s} />
        ))}

        <Heading>{c.ui.education}</Heading>
        <ul className="space-y-1 text-sm">
          {c.education.map((e) => (
            <li key={e}>
              <Dotted text={e} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
