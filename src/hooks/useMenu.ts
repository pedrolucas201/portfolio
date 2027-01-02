import { useCallback, useEffect, useState } from 'react'

const inHistory = () => Boolean(history.state?.menu)

// Menu aberto é uma entrada marcada no histórico: o "voltar" do celular fecha o menu, em vez de trocar de aba ou sair do site.
export function useMenu() {
  const [menu, setMenu] = useState(inHistory)

  const openMenu = useCallback(() => {
    history.pushState({ menu: true }, '')
    setMenu(true)
  }, [])

  // Sem tirar a entrada, o próximo "voltar" pareceria não fazer nada. Se uma aba já ocupou o lugar dela (useTabs), não volta.
  const closeMenu = useCallback(() => {
    setMenu(false)
    if (inHistory()) history.back()
  }, [])

  useEffect(() => {
    const sync = () => setMenu(inHistory())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  return { menu, openMenu, closeMenu }
}
