import { useCallback, useEffect, useState } from 'react'
import { ler, gravar } from '../lib/storage'

const CHAVE = 'almoco:tema'

type Escolha = 'claro' | 'escuro' | null

/**
 * Tema claro/escuro.
 *
 * Sem escolha do usuário (`null`), o app acompanha a preferência do sistema e
 * continua acompanhando se ela mudar — quem usa o telefone no modo automático
 * vê o app trocar junto ao anoitecer. Assim que o botão é usado, a escolha
 * passa a valer sobre o sistema e fica gravada neste navegador.
 */
export function useTema() {
  const [escolha, setEscolha] = useState<Escolha>(() => ler<Escolha>(CHAVE, null))
  const [sistemaEscuro, setSistemaEscuro] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches,
  )

  useEffect(() => {
    const consulta = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!consulta) return
    const aoMudar = (e: MediaQueryListEvent) => setSistemaEscuro(e.matches)
    consulta.addEventListener('change', aoMudar)
    return () => consulta.removeEventListener('change', aoMudar)
  }, [])

  useEffect(() => {
    const raiz = document.documentElement
    if (escolha) raiz.dataset.tema = escolha
    else delete raiz.dataset.tema
    gravar(CHAVE, escolha)
  }, [escolha])

  const escuro = escolha ? escolha === 'escuro' : sistemaEscuro

  const alternar = useCallback(() => {
    setEscolha(escuro ? 'claro' : 'escuro')
  }, [escuro])

  return { escuro, alternar }
}
