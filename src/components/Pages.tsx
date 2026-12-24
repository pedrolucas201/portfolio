import { EMAIL, type Content } from '../content'
import { contactIcon } from '../lib/contact'
import { whatsapp } from '../lib/request'
import { DownloadIcon } from './DownloadIcon'
import { Icon, type IconName } from './Icon'
import { Section } from './Section'

const card = 'rounded-xl border border-line bg-panel/80 p-4 backdrop-blur'

export function MethodPage({ c }: { c: Content }) {
  return (
    <Section id="method" title={c.ui.nav.method}>
      <ol className="grid gap-3 md:grid-cols-2">
        {c.method.map((m, i) => (
          <li key={m.title} className={card}>
            <p className="font-mono text-[11px] text-accent">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 font-semibold">{m.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-fg/85">{m.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function ContactPage({ c, onCopy }: { c: Content; onCopy: () => void }) {
  const rows: { href: string; label: string; icon: IconName; download?: boolean }[] = [
    { href: whatsapp(c.ui.cta.hello), label: 'WhatsApp', icon: 'chat' },
    ...c.contacts.map((l) => ({ ...l, icon: contactIcon(l.href) })),
    { href: c.cv.href, label: c.cv.label, icon: 'file', download: true },
  ]
  return (
    <Section id="contact" title={c.ui.nav.contact}>
      <p className="mb-4 text-muted">{c.ui.contact.intro}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {rows.map((r) => {
          const web = r.href.startsWith('http')
          return (
            <li key={r.href} className="flex min-w-0 items-center rounded-xl border border-line bg-panel/80 backdrop-blur hover:border-accent/40 sm:first:col-span-2">
              {/* O link ocupa a linha inteira: no celular dá pra tocar em qualquer ponto. */}
              <a
                href={r.href}
                download={r.download}
                target={web ? '_blank' : undefined}
                rel={web ? 'noreferrer' : undefined}
                className="flex min-w-0 flex-1 items-center gap-3 p-4 font-medium hover:text-accent"
              >
                <Icon name={r.icon} className="size-4 shrink-0 text-muted" />
                <span className="min-w-0 flex-1 truncate">{r.label}</span>
                {r.download && <DownloadIcon className="size-4 shrink-0 text-muted" />}
                {web && <Icon name="external" className="size-4 shrink-0 text-muted" />}
              </a>
              {r.label === EMAIL && (
                <button
                  type="button"
                  onClick={onCopy}
                  className="mr-4 min-h-8 shrink-0 rounded border border-line px-2.5 font-mono text-[11px] text-muted hover:border-accent hover:text-accent"
                >
                  {c.ui.contact.copy}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
