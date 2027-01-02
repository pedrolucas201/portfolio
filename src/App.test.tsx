/// <reference types="node" />
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { content } from './content'
import { Cv } from './Cv'
import { careerUptime } from './lib/uptime'
import snapshot from './github-snapshot.json'
import { requestMailto, requestWhatsapp } from './lib/request'
import { inProduction, usedIn } from './lib/stack'
import { readStatus, STATUS_URL, withMeasures } from './lib/status'

const hash = (w: string) => createHash('sha256').update(w).digest('hex').slice(0, 16)
const FORBIDDEN = new Set(['9bc5648bcebea3ab', '83270f787967e067', '8224b82eefe8d232', '52667e8b16cdc074', 'cee373168fe39366', '711438b7374d532d', 'fe14010b4fe83303', 'f8e6ff5696022369', 'a93e7fc04e20e480'])

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('o site não deveria chamar a rede'))))
  sessionStorage.clear()
  history.replaceState(null, '', '/')
})

// Abre uma aba pela paleta Ctrl+K, como um visitante faria pelo teclado.
function openTab(query: string) {
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
  const box = screen.getByRole('combobox')
  fireEvent.change(box, { target: { value: query } })
  fireEvent.keyDown(box, { key: 'Enter' })
}
// Voltar no histórico é assíncrono, no jsdom como no navegador: espera chegar.
const volta = (acao: () => void = () => history.back()) =>
  act(async () => {
    const chegou = new Promise((r) => window.addEventListener('popstate', r, { once: true }))
    acao()
    await chegou
  })
const aba = () => document.querySelector('[aria-current=page]')!.id
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('mostra contato e CV clicáveis no topo, mesmo durante a abertura', () => {
    render(<App />)
    expect(screen.getByRole('status', { name: /operacionais|operational/ })).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /devgomesss@gmail\.com/ })[0].getAttribute('href')).toBe('mailto:devgomesss@gmail.com')
    // Topo do perfil e atalho na sidebar: os dois baixam o PDF do idioma atual.
    const cvs = screen.getAllByRole('link', { name: /Currículo \(PDF\)|Resume \(PDF\)|Baixar currículo|Download resume/ })
    expect(cvs).toHaveLength(2)
    for (const cv of cvs) {
      expect(cv.hasAttribute('download')).toBe(true)
      expect(cv.getAttribute('href')).toMatch(/^\/cv-(pt|en)\.pdf$/)
    }
  })

  it('pular a abertura fecha e não repete na mesma sessão', () => {
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /pular|skip/ }))
    expect(screen.queryByRole('status', { name: /operacionais|operational/ })).toBeNull()
    unmount()
    render(<App />)
    expect(screen.queryByRole('status', { name: /operacionais|operational/ })).toBeNull()
  })

  it('Ctrl+K abre a paleta, filtra e executa com Enter', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(<App />)
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const box = screen.getByRole('combobox')
    fireEvent.change(box, { target: { value: 'mail' } })
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await volta(() => fireEvent.keyDown(box, { key: 'Enter' }))
    expect(writeText).toHaveBeenCalledWith('devgomesss@gmail.com')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('data do último commit vem do retrato: 30 dias depois, os cards mostram o mesmo', () => {
    const dates = () => {
      cleanup()
      render(<App />)
      openTab('now')
      return screen.getAllByText(/(último em|last on) \S+ ?\d\d$/).map((e) => e.textContent)
    }
    const today = dates()
    expect(today.length).toBeGreaterThan(0)
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(Date.now() + 30 * 86_400_000)
    try {
      expect(dates()).toEqual(today)
    } finally {
      vi.useRealTimers()
    }
  })

  it('commits vêm do retrato do build: nenhuma chamada à API do GitHub no navegador', () => {
    render(<App />)
    expect(screen.getAllByText(String(snapshot.total)).length).toBeGreaterThan(0)
    openTab('now')
    expect(screen.getByText(/retrato de|snapshot from/)).toBeTruthy()
    for (const [url] of vi.mocked(fetch).mock.calls) expect(url).toBe(STATUS_URL)
  })

  it('abas: abre serviço pela paleta, fecha e volta pra vizinha; o #hash acompanha', () => {
    render(<App />)
    expect([...document.querySelectorAll('[id^=tab-]')].map((t) => t.id)).toEqual(['tab-overview', 'tab-work', 'tab-projects', 'tab-now'])
    openTab('DashUnlock')
    expect(document.querySelector('[aria-current=page]')!.id).toBe('tab-dashunlock')
    expect(location.hash).toBe('#dashunlock')
    expect(screen.getByText(/Arquitetura|Architecture/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /(fechar|close) DashUnlock/ }))
    expect(document.getElementById('tab-dashunlock')).toBeNull()
    expect(document.querySelector('[aria-current=page]')!.id).toBe('tab-now')
  })

  it('voltar até o endereço sem # mostra o Início e não grava outra entrada no histórico', () => {
    render(<App />)
    openTab('projects')
    expect(document.querySelector('[aria-current=page]')!.id).toBe('tab-projects')
    history.replaceState(null, '', '/')
    fireEvent.popState(window)
    expect(document.querySelector('[aria-current=page]')!.id).toBe('tab-overview')
    expect(location.hash).toBe('')
  })

  it('menu do celular: o × fecha e devolve o foco; Enter nele não abre o item selecionado', async () => {
    render(<App />)
    const menu = screen.getByRole('button', { name: 'menu' })
    fireEvent.click(menu)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'DashUnlock' } })
    const x = screen.getByRole('button', { name: /^(fechar|close)$/ })
    fireEvent.keyDown(x, { key: 'Enter' })
    expect(document.getElementById('tab-dashunlock')).toBeNull()
    await volta(() => fireEvent.click(x))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(menu)
  })

  it.each<[string, () => void]>([
    ['o voltar do celular', () => history.back()],
    ['o ×', () => fireEvent.click(screen.getByRole('button', { name: /^(fechar|close)$/ }))],
    ['Esc', () => fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' })],
    ['toque fora', () => fireEvent.click(screen.getByRole('dialog').parentElement!)],
    ['Ctrl+K', () => fireEvent.keyDown(window, { key: 'k', ctrlKey: true })],
    ['a aba em que já está', () => fireEvent.click(screen.getByRole('option', { name: /^(Projetos|Projects)/ }))],
  ])('fechar o menu com %s não muda a aba nem deixa passo sobrando no histórico', async (_, fechar) => {
    render(<App />)
    openTab('work')
    openTab('projects')
    fireEvent.click(screen.getByRole('button', { name: 'menu' }))
    await volta(fechar)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect([aba(), location.hash]).toEqual(['tab-projects', '#projects'])
    // Aba escolhida no menu: voltar leva pra de antes, com o menu fechado, até o endereço de chegada.
    await volta()
    expect([aba(), location.hash, screen.queryByRole('dialog')]).toEqual(['tab-work', '#work', null])
    await volta()
    expect([aba(), location.hash, screen.queryByRole('dialog')]).toEqual(['tab-overview', '', null])
  })

  it('aba escolhida no menu fica aberta: fechar o menu não desfaz a escolha', async () => {
    render(<App />)
    openTab('projects')
    await act(() => new Promise((r) => setTimeout(r, 20)))
    expect([aba(), location.hash]).toEqual(['tab-projects', '#projects'])
  })

  it('escolher Início no menu, já no Início, não deixa passo sobrando', async () => {
    render(<App />)
    const passos = history.length
    fireEvent.click(screen.getByRole('button', { name: 'menu' }))
    await volta(() => fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' }))
    expect([aba(), location.hash, history.state]).toEqual(['tab-overview', '', null])
    expect(history.length).toBeLessThanOrEqual(passos + 1)
  })

  it('currículo pelo menu: o PDF só abre depois que a entrada do menu saiu do histórico', async () => {
    const abre = vi.fn(() => expect(history.state).toBeNull())
    vi.stubGlobal('open', abre)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'menu' }))
    fireEvent.change(screen.getByRole('combobox'), { target: { value: content.en.ui.palette.download } })
    await volta(() => fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' }))
    expect(abre).toHaveBeenCalledExactlyOnceWith('/cv-en.pdf', '_self')
  })

  it.each(['curriculo', 'cv', 'email', 'whatsapp', 'orçamento'])('busca do menu acha "%s"', (query) => {
    render(<App />)
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    fireEvent.change(screen.getByRole('combobox'), { target: { value: query } })
    expect(screen.getAllByRole('option').length).toBeGreaterThan(0)
  })

  it('sidebar recolhe, mantém os nomes acessíveis e lembra a escolha', () => {
    localStorage.clear()
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: content.en.ui.nav.collapse }))
    expect(screen.getByRole('button', { name: content.en.ui.nav.expand })).toBeTruthy()
    // recolhida, o link continua com nome (texto escondido só visualmente)
    expect(screen.getAllByRole('link', { name: content.en.ui.nav.stack }).length).toBeGreaterThan(0)
    unmount()
    render(<App />)
    expect(screen.getByRole('button', { name: content.en.ui.nav.expand })).toBeTruthy()
    localStorage.clear()
  })

  it('início tem o "sobre"; tela limpa esconde o painel e Esc volta', () => {
    render(<App />)
    for (const a of content.en.about) expect(screen.getByRole('region', { name: a.title })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: content.en.ui.clean.button }))
    expect(screen.getByRole('img', { name: 'PL' })).toBeTruthy()
    expect(screen.queryByRole('region', { name: content.en.about[0].title })).toBeNull()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('img', { name: 'PL' })).toBeNull()
    expect(screen.getByRole('region', { name: content.en.about[0].title })).toBeTruthy()
  })

  it('link direto (#stack) já abre a aba certa; clicar na tecnologia mostra onde ela roda', () => {
    history.replaceState(null, '', '/#stack')
    render(<App />)
    expect(document.querySelector('[aria-current=page]')!.id).toBe('tab-stack')
    fireEvent.click(screen.getByRole('button', { name: /^Laravel/ }))
    const result = screen.getByRole('button', { name: /^Pierfans/ })
    fireEvent.click(result)
    expect(document.querySelector('[aria-current=page]')!.id).toBe('tab-pierfans')
  })

  it('troca de idioma atualiza o lang do documento', () => {
    render(<App />)
    const before = document.documentElement.lang
    fireEvent.click(screen.getAllByRole('button', { name: /^(EN|PT)$/ })[0])
    expect(document.documentElement.lang).not.toBe(before)
  })
})

describe('lógica', () => {
  it('pedido vira link de WhatsApp e de e-mail com a mensagem intacta', () => {
    const draft = { type: 'Projeto', name: 'Ana & Cia', message: 'App de pedidos\nprazo: março' }
    const wa = new URL(requestWhatsapp(draft, 'assinatura'))
    expect(wa.host).toBe('wa.me')
    expect(wa.searchParams.get('text')).toBe('[Projeto] Ana & Cia\n\nApp de pedidos\nprazo: março\n\nAna & Cia · assinatura')
    const mail = requestMailto(draft, 'assinatura')
    expect(mail.startsWith('mailto:devgomesss@gmail.com?')).toBe(true)
    const params = new URLSearchParams(mail.split('?')[1])
    expect(params.get('subject')).toBe('[Projeto] Ana & Cia')
    expect(params.get('body')).toBe('App de pedidos\nprazo: março\n\nAna & Cia · assinatura')
  })

  it('stack: "Java" não casa com "JavaScript", "Laravel" casa com "Laravel 11"', () => {
    const ids = (t: string) => usedIn(content.pt, t).map((s) => s.id)
    expect(ids('Laravel')).toEqual(['pierfans'])
    expect(ids('Java')).toEqual(['virtual-vision', 'dashunlock'])
    expect(ids('JavaScript')).toEqual(['virtual-vision', 'lacarne'])
    expect(ids('Go')).toEqual(['invo', 'vigia', 'gas'])
    expect(inProduction(content.pt, 'Node.js')).toBe(false)
  })

  it('stack: tecnologia implícita conta (Flutter → Dart) e nada "em produção" fica sem projeto', () => {
    const ids = (t: string) => usedIn(content.pt, t).map((s) => s.id)
    expect(ids('Dart')).toEqual(['invo'])
    expect(ids('PHP')).toEqual(['pierfans'])
    expect(ids('TypeScript')).toEqual(['galeteria', 'portfolio'])
    expect(ids('React')).toEqual(['galeteria', 'limapaz', 'gas', 'portfolio'])
    for (const lang of ['pt', 'en'] as const) {
      for (const tech of content[lang].stackGroups.flatMap((g) => g.items)) {
        if (inProduction(content[lang], tech)) expect(usedIn(content[lang], tech), tech).not.toHaveLength(0)
      }
    }
  })

  it('medição do vigia: vale por 1 h, arredonda pra baixo e não inventa status', () => {
    const now = Date.parse('2026-12-24T05:07:00Z')
    const file = (ok: boolean, at = '2026-12-24T05:00:00Z') => ({
      versao: 1,
      medido_em: at,
      servicos: [{ id: 'portfolio', ok, dias: [{ medicoes: 5000, ok: 4999 }] }, { id: 'gas', ok, dias: [] }],
    })
    const status = (data: unknown) => Object.fromEntries(withMeasures(content.pt, readStatus(data, now)).projects.map((s) => [s.id, s.status]))
    expect(readStatus(file(true), now).portfolio).toEqual({ ok: true, min: 7, pct: 99.9, days: 1 })
    expect(status(file(true))).toMatchObject({ portfolio: 'ok', gas: 'ok', lacarne: 'ok' })
    expect(status(file(false))).toMatchObject({ portfolio: 'off', gas: 'paused', lacarne: 'ok' })
    // Pausado não mostra "0% no ar".
    expect(withMeasures(content.pt, readStatus(file(false), now)).projects.find((s) => s.id === 'gas')).not.toHaveProperty('measure')
    for (const bad of [file(false, '2026-12-24T03:00:00Z'), null, {}, { medido_em: 'x' }, { medido_em: '2026-12-24T05:00:00Z' }]) {
      expect(readStatus(bad, now)).toEqual({})
    }
  })

  it('uptime de carreira conta desde nov/2024', () => {
    expect(careerUptime(new Date(2026, 10, 9))).toBe('2y 0m')
    expect(careerUptime(new Date(2025, 4, 1))).toBe('0y 6m')
  })
})

describe('content', () => {
  it('pt e en têm os mesmos itens', () => {
    for (const key of ['work', 'projects', 'incidents', 'education'] as const) {
      expect(content.en[key].length).toBe(content.pt[key].length)
    }
    expect(content.en.incidents[0].log.length).toBe(content.pt.incidents[0].log.length)
  })

  it('retrato do git: repositório privado só tem data, nunca mensagem nem link', () => {
    const repos = (snapshot as { repos?: Record<string, { private: boolean; recent: object[] }> }).repos ?? {}
    for (const r of Object.values(repos).filter((r) => r.private)) {
      for (const commit of r.recent) expect(Object.keys(commit)).toEqual(['date'])
    }
  })

  it('retrato do git: ajuste de currículo não aparece como trabalho', () => {
    const { commits, repos } = snapshot as { commits: { message: string }[]; repos: Record<string, { recent: { message?: string }[] }> }
    const messages = [...commits, ...Object.values(repos).flatMap((r) => r.recent)].map((c) => c.message ?? '')
    for (const m of messages) expect(m).not.toMatch(/\bcvs?\b|curr[ií]culo|linkedin|cargo|per[ií]odo|trajet[oó]ria|vaga/i)
  })

  // O mapa empresa → repositórios de cliente só existe na máquina do Pedro (fora do git). Onde ele existe,
  // nenhum nome de repo listado lá pode aparecer no conteúdo ou no retrato publicado.
  it.runIf(existsSync('activity.private.json'))('nenhum nome de repo de cliente vaza pro site', () => {
    const map = JSON.parse(readFileSync('activity.private.json', 'utf8')) as Record<string, string[]>
    const published = (JSON.stringify(content) + JSON.stringify(snapshot)).toLowerCase()
    for (const full of Object.values(map).flat()) {
      expect(published).not.toContain(full.toLowerCase())
      expect(published).not.toContain(full.split('/')[1].toLowerCase())
    }
  })

  // O que NÃO pode ir pro site nem pro CV (lista no PRD, fora do repo). Os termos ficam só como hash
  // pra que a própria guarda não publique o que ela protege.
  it('não vaza nada da lista de privados (site, CV e commits do retrato)', () => {
    const cvText = (['pt', 'en'] as const).map((l) => render(<Cv c={content[l]} />).container.textContent).join(' ')
    const words = (JSON.stringify(content) + JSON.stringify(snapshot) + ' ' + cvText).toLowerCase().split(/[\s"',:;()·]+/)
    const grams = words.flatMap((w, i) => [w, `${w} ${words[i + 1] ?? ''}`])
    const leaked = grams.filter((g) => FORBIDDEN.has(hash(g)))
    expect(leaked).toEqual([])
  })
})
