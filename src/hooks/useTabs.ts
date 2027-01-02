import { useCallback, useEffect, useState } from 'react'

const fromHash = () => decodeURIComponent(location.hash.slice(1))

// Abas abertas + aba ativa, sincronizadas com o #hash (link direto pra uma aba funciona e o "voltar" também).
export function useTabs(initial: string[], isValid: (id: string) => boolean) {
  const [tabs, setTabs] = useState<string[]>(() => {
    const h = fromHash()
    return isValid(h) && !initial.includes(h) ? [...initial, h] : initial
  })
  const [active, setActive] = useState<string>(() => (isValid(fromHash()) ? fromHash() : initial[0]))

  const show = useCallback(
    (id: string) => {
      if (!isValid(id)) return
      setTabs((t) => (t.includes(id) ? t : [...t, id]))
      setActive(id)
    },
    [isValid],
  )

  const open = useCallback(
    (id: string) => {
      show(id)
      if (!isValid(id) || (fromHash() || initial[0]) === id) return
      // Aba escolhida no menu ocupa a entrada do menu (useMenu): voltar leva pra aba de antes, não pro menu aberto.
      history[history.state?.menu ? 'replaceState' : 'pushState'](null, '', `#${id}`)
    },
    [show, isValid, initial],
  )

  const close = (id: string) => {
    if (tabs.length === 1) return
    const i = tabs.indexOf(id)
    const next = tabs.filter((t) => t !== id)
    setTabs(next)
    if (active === id) {
      const neighbor = next[Math.max(0, i - 1)]
      setActive(neighbor)
      history.replaceState(null, '', `#${neighbor}`)
    }
  }

  useEffect(() => {
    // Endereço sem # é a primeira aba. Só mostra, não grava no histórico: gravar prenderia o "voltar" aqui.
    const onHash = () => show(fromHash() || initial[0])
    window.addEventListener('popstate', onHash)
    window.addEventListener('hashchange', onHash)
    return () => {
      window.removeEventListener('popstate', onHash)
      window.removeEventListener('hashchange', onHash)
    }
  }, [show, initial])

  return { tabs, active, open, close }
}
