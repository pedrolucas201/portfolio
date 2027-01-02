import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { content, EMAIL, type Lang, type Service } from './content'
import { Backdrop } from './components/Backdrop'
import { Boot } from './components/Boot'
import { CleanScreen } from './components/CleanScreen'
import { CommandPalette, type Command } from './components/CommandPalette'
import { IncidentReplay } from './components/IncidentReplay'
import { Overview } from './components/Overview'
import { CvPage } from './components/CvPage'
import { NowPage } from './components/NowPage'
import { ContactPage, MethodPage } from './components/Pages'
import { RequestPage } from './components/RequestPage'
import { Section } from './components/Section'
import { ServiceCard } from './components/ServiceCard'
import type { IconName } from './components/Icon'
import { Sidebar, type NavItem } from './components/Sidebar'
import { StackPage } from './components/StackPage'
import { TabBar, type Tab } from './components/TabBar'
import { TopBar } from './components/TopBar'
import { activity, privateTotal } from './activity'
import { useMenu } from './hooks/useMenu'
import { useTabs } from './hooks/useTabs'
import { whatsapp } from './lib/request'
import { useMeasures, withMeasures } from './lib/status'

// Menu recolhido é preferência de quem visita: fica no navegador dele. Sem storage, abre normal.
const SIDEBAR_KEY = 'sidebar-collapsed'
function initialCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === '1'
  } catch {
    return false
  }
}

const initialLang = (): Lang => (navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en')

// A abertura só roda na primeira visita da sessão, em tela grande e nunca com movimento reduzido.
// No celular o recrutador tem 30 s: o nome aparece direto.
function shouldBoot(): boolean {
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce), (max-width: 1023px)').matches) return false
    return sessionStorage.getItem('booted') !== '1'
  } catch {
    return false
  }
}

const SECTIONS = ['overview', 'work', 'projects', 'now', 'method', 'incidents', 'stack', 'cv', 'requests', 'contact'] as const
type SectionId = (typeof SECTIONS)[number]
const ICON: Record<SectionId, IconName> = {
  overview: 'user',
  work: 'briefcase',
  projects: 'folder',
  now: 'activity',
  method: 'checks',
  incidents: 'alert',
  stack: 'layers',
  cv: 'file',
  requests: 'mail',
  contact: 'at',
}
// O console já abre "povoado": quem chega vê o resumo e as abas principais sem procurar.
const START_TABS = ['overview', 'work', 'projects', 'now']
// O que a pessoa digita na busca e não está no nome da aba.
const KEYWORDS: Partial<Record<string, string>> = {
  cv: 'cv resume curriculo',
  requests: 'orcamento site freela quote',
  contact: 'whatsapp telefone phone',
}

const SERVICES: Service[] = [...content.pt.work, ...content.pt.projects]
const isSection = (id: string): id is SectionId => (SECTIONS as readonly string[]).includes(id)
const isTab = (id: string) => isSection(id) || SERVICES.some((s) => s.id === id)

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [booting, setBooting] = useState(shouldBoot)
  const [firstVisit] = useState(booting)
  const { menu, openMenu, closeMenu } = useMenu()
  const [collapsed, setCollapsed] = useState(initialCollapsed)
  const toggleSidebar = () =>
    setCollapsed((v) => {
      try {
        localStorage.setItem(SIDEBAR_KEY, v ? '0' : '1')
      } catch {
        /* sem storage: vale só nesta visita */
      }
      return !v
    })
  const [toast, setToast] = useState('')
  // Tela limpa vale só pra aba em que foi ligada: trocar de aba desliga sozinho.
  const [cleanOn, setCleanOn] = useState<string | null>(null)
  const { tabs, active, open, close } = useTabs(START_TABS, isTab)
  const clean = cleanOn === active
  const closeClean = useCallback(() => setCleanOn(null), [])
  const measures = useMeasures()
  const c = useMemo(() => withMeasures(content[lang], measures), [lang, measures])

  const nav: NavItem[] = useMemo(() => SECTIONS.map((id) => ({ id, label: c.ui.nav[id], icon: ICON[id] })), [c])
  const service = (id: string) => [...c.work, ...c.projects].find((s) => s.id === id)

  const toggleLang = useCallback(() => setLang((l) => (l === 'pt' ? 'en' : 'pt')), [])
  const endBoot = useCallback(() => {
    setBooting(false)
    try {
      sessionStorage.setItem('booted', '1')
    } catch {
      /* sem storage: a abertura volta na próxima visita, sem problema */
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
  }, [lang])

  // Aba nova começa do topo, não no ponto onde a anterior estava rolada.
  useEffect(() => {
    window.scrollTo?.({ top: 0 })
  }, [active])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        ;(menu ? closeMenu : openMenu)()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu, openMenu, closeMenu])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(t)
  }, [toast])

  // Só depois do "voltar" que fecha o menu: no mesmo instante, ele cancela a abertura do PDF.
  const openCv = () => window.addEventListener('popstate', () => window.open(c.cv.href, '_self'), { once: true })
  const copyEmail = () => navigator.clipboard?.writeText(EMAIL).then(() => setToast(c.ui.palette.copied))

  const tabBar: Tab[] = tabs.map((id) =>
    isSection(id)
      ? { id, label: c.ui.nav[id], icon: ICON[id] }
      : { id, label: service(id)!.name.split(' · ')[0], icon: 'server' },
  )

  const commands: Command[] = [
    ...nav.map((n) => ({ id: `go-${n.id}`, label: n.label, hint: '#', keywords: KEYWORDS[n.id], run: () => open(n.id) })),
    ...[...c.work, ...c.projects].map((s) => ({ id: `svc-${s.id}`, label: s.name, hint: c.ui.statusLabel[s.status], run: () => open(s.id) })),
    { id: 'copy-email', label: c.ui.palette.copyEmail, hint: EMAIL, run: copyEmail },
    { id: 'whatsapp', label: 'WhatsApp', hint: '↗', run: () => window.open(whatsapp(c.ui.cta.hello), '_blank') },
    { id: 'cv', label: c.ui.palette.download, hint: 'PDF', keywords: KEYWORDS.cv, run: openCv },
    ...c.contacts.slice(1).map((l) => ({ id: `open-${l.label}`, label: l.label, hint: '↗', run: () => window.open(l.href, '_blank') })),
    { id: 'clean', label: c.ui.clean.button, hint: '◎', run: () => setCleanOn(active) },
    { id: 'lang', label: c.ui.switchLang === 'EN' ? 'English' : 'Português', hint: c.ui.switchLang, run: toggleLang },
  ]

  const views: Record<SectionId, () => ReactNode> = {
    overview: () => <Overview
        c={c}
        commits={activity.total}
        privateCommits={privateTotal.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en')}
        asOf={new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en', { day: '2-digit', month: 'short' }).format(new Date(activity.snapshotAt!))}
        roll={firstVisit}
        ready={!booting}
      />,
    work: () => (
      <Section id="work" title={c.ui.nav.work}>
        <ul className="grid gap-3">
          {c.work.map((s) => (
            <ServiceCard key={s.id} service={s} ui={c.ui} defaultOpen={Boolean(s.highlights)} />
          ))}
        </ul>
      </Section>
    ),
    projects: () => (
      <Section id="projects" title={c.ui.nav.projects}>
        {/* Card com foto e card sem foto não dividem linha: o sem foto esticava e ficava com um buraco no meio. */}
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 md:max-xl:[&>:last-child:nth-child(odd)]:col-span-2 md:max-xl:[&>:last-child:nth-child(odd)_img]:aspect-[16/5]">
          {c.projects.filter((s) => s.shot).map((s) => (
            <ServiceCard key={s.id} service={s} ui={c.ui} />
          ))}
        </ul>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {c.projects.filter((s) => !s.shot).map((s) => (
            <ServiceCard key={s.id} service={s} ui={c.ui} />
          ))}
        </ul>
      </Section>
    ),
    now: () => <NowPage c={c} lang={lang === 'pt' ? 'pt-BR' : 'en'} onOpen={open} activity={activity} />,
    method: () => <MethodPage c={c} />,
    cv: () => <CvPage c={c} />,
    requests: () => <RequestPage c={c} />,
    contact: () => <ContactPage c={c} onCopy={copyEmail} />,
    incidents: () => (
      <Section id="incidents" title={c.ui.nav.incidents}>
        <div className="grid gap-4">
          {c.incidents.map((i) => (
            <IncidentReplay key={i.date + i.service} incident={i} labels={c.ui.incident} />
          ))}
        </div>
      </Section>
    ),
    stack: () => <StackPage c={c} onOpen={open} />,
  }

  const current = service(active)
  const view = isSection(active) ? (
    views[active]()
  ) : current ? (
    <Section id={current.id} title={current.name}>
      <ul>
        <ServiceCard key={current.id} service={current} ui={c.ui} defaultOpen />
      </ul>
    </Section>
  ) : null

  return (
    <>
      <Backdrop />
      {booting && <Boot boot={c.ui.boot} name={c.name} onDone={endBoot} />}

      <div className="flex">
        <Sidebar
          c={c}
          items={nav}
          active={active}
          openTabs={tabs}
          collapsed={collapsed}
          onToggle={toggleSidebar}
          onPalette={openMenu}
          onLang={toggleLang}
        />
        <div className="min-w-0 flex-1">
          <div className="sticky top-0 z-30">
            <TopBar c={c} onPalette={openMenu} onLang={toggleLang} clean={clean} onClean={() => setCleanOn(clean ? null : active)} />
            <TabBar tabs={tabBar} active={active} onSelect={open} onClose={close} closeLabel={c.ui.service.close} ariaLabel={c.ui.nav.tabs} />
          </div>
          <main
            key={active}
            className="mx-auto max-w-5xl animate-rise px-4 pt-6 pb-24 sm:px-8 sm:pt-8"
          >
            {clean ? <CleanScreen onBack={closeClean} /> : view}
          </main>
        </div>
      </div>

      {menu && (
        <CommandPalette
          onClose={closeMenu}
          commands={commands}
          placeholder={c.ui.palette.placeholder}
          empty={c.ui.palette.none}
          closeLabel={c.ui.service.close}
        />
      )}
      {toast && (
        <p role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-rise rounded-lg border border-accent/40 bg-panel px-4 py-2 font-mono text-sm text-accent">
          ✓ {toast}
        </p>
      )}
    </>
  )
}
