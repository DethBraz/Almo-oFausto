import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Reservas, Turma } from '../types'
import { TURMAS_INICIAIS } from '../data/turmasIniciais'
import { ler, gravar } from '../lib/storage'
import { chaveDoDia } from '../lib/datas'

const CHAVE_TURMAS = 'almoco:turmas'
const CHAVE_RESERVAS = 'almoco:reservas'

/**
 * Estado central do app.
 *
 * Duas coisas separadas e persistidas de forma independente:
 *  - `turmas`   — quem estuda na escola (muda quando aluno entra ou sai)
 *  - `reservas` — quem almoça em cada dia, indexado por data
 *
 * Manter as duas separadas e' o que permite editar a lista de alunos sem
 * perder o historico de confirmacoes dos dias anteriores.
 */
export function useAlmoco() {
  const [turmas, setTurmas] = useState<Turma[]>(() =>
    ler<Turma[]>(CHAVE_TURMAS, TURMAS_INICIAIS),
  )
  const [reservas, setReservas] = useState<Reservas>(() =>
    ler<Reservas>(CHAVE_RESERVAS, {}),
  )
  const [dia, setDia] = useState<string>(() => chaveDoDia())

  useEffect(() => gravar(CHAVE_TURMAS, turmas), [turmas])
  useEffect(() => gravar(CHAVE_RESERVAS, reservas), [reservas])

  const confirmadosHoje = useMemo(
    () => new Set(reservas[dia] ?? []),
    [reservas, dia],
  )

  const definirConfirmados = useCallback(
    (proximo: Set<string>) => {
      setReservas((r) => ({ ...r, [dia]: [...proximo] }))
    },
    [dia],
  )

  const alternarAluno = useCallback(
    (alunoId: string) => {
      const proximo = new Set(confirmadosHoje)
      if (!proximo.delete(alunoId)) proximo.add(alunoId)
      definirConfirmados(proximo)
    },
    [confirmadosHoje, definirConfirmados],
  )

  const definirTurma = useCallback(
    (turmaId: string, confirmar: boolean) => {
      const turma = turmas.find((t) => t.id === turmaId)
      if (!turma) return
      const proximo = new Set(confirmadosHoje)
      for (const aluno of turma.alunos) {
        if (confirmar) proximo.add(aluno.id)
        else proximo.delete(aluno.id)
      }
      definirConfirmados(proximo)
    },
    [turmas, confirmadosHoje, definirConfirmados],
  )

  const limparDia = useCallback(() => definirConfirmados(new Set()), [
    definirConfirmados,
  ])

  // ---- Edicao da lista de alunos -------------------------------------

  const adicionarAluno = useCallback((turmaId: string, nome: string) => {
    const limpo = nome.trim()
    if (!limpo) return
    setTurmas((ts) =>
      ts.map((t) =>
        t.id === turmaId
          ? {
              ...t,
              alunos: [
                ...t.alunos,
                { id: `${turmaId}-${crypto.randomUUID().slice(0, 8)}`, nome: limpo },
              ],
            }
          : t,
      ),
    )
  }, [])

  const renomearAluno = useCallback((alunoId: string, nome: string) => {
    const limpo = nome.trim()
    if (!limpo) return
    setTurmas((ts) =>
      ts.map((t) => ({
        ...t,
        alunos: t.alunos.map((a) => (a.id === alunoId ? { ...a, nome: limpo } : a)),
      })),
    )
  }, [])

  /**
   * Remove o aluno da lista e tambem de todas as reservas ja gravadas, para
   * nao deixar id orfao inflando a contagem de dias passados.
   */
  const removerAluno = useCallback((alunoId: string) => {
    setTurmas((ts) =>
      ts.map((t) => ({ ...t, alunos: t.alunos.filter((a) => a.id !== alunoId) })),
    )
    setReservas((r) =>
      Object.fromEntries(
        Object.entries(r).map(([d, ids]) => [d, ids.filter((id) => id !== alunoId)]),
      ),
    )
  }, [])

  const adicionarTurma = useCallback((nome: string) => {
    const limpo = nome.trim()
    if (!limpo) return
    setTurmas((ts) => [
      ...ts,
      { id: `turma-${crypto.randomUUID().slice(0, 8)}`, nome: limpo, alunos: [] },
    ])
  }, [])

  const renomearTurma = useCallback((turmaId: string, nome: string) => {
    const limpo = nome.trim()
    if (!limpo) return
    setTurmas((ts) => ts.map((t) => (t.id === turmaId ? { ...t, nome: limpo } : t)))
  }, [])

  const removerTurma = useCallback((turmaId: string) => {
    setTurmas((ts) => {
      const turma = ts.find((t) => t.id === turmaId)
      if (turma) {
        const ids = new Set(turma.alunos.map((a) => a.id))
        setReservas((r) =>
          Object.fromEntries(
            Object.entries(r).map(([d, lista]) => [
              d,
              lista.filter((id) => !ids.has(id)),
            ]),
          ),
        )
      }
      return ts.filter((t) => t.id !== turmaId)
    })
  }, [])

  const substituirTurmas = useCallback((novas: Turma[]) => setTurmas(novas), [])

  return {
    turmas,
    reservas,
    dia,
    setDia,
    confirmadosHoje,
    alternarAluno,
    definirTurma,
    limparDia,
    adicionarAluno,
    renomearAluno,
    removerAluno,
    adicionarTurma,
    renomearTurma,
    removerTurma,
    substituirTurmas,
  }
}
