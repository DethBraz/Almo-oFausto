import { useMemo, useState } from 'react'
import { Download, Printer, Search, Settings, Utensils } from 'lucide-react'
import type { FiltroStatus } from './types'
import { useAlmoco } from './hooks/useAlmoco'
import { dataPorExtenso } from './lib/datas'
import { normalizar } from './lib/texto'
import { TurmaSection } from './components/TurmaSection'
import { PrintView } from './components/PrintView'
import { GerenciarTurmas } from './components/GerenciarTurmas'

export default function App() {
  const app = useAlmoco()
  const { turmas, confirmadosHoje, dia } = app

  const [busca, setBusca] = useState('')
  const [turmaFiltro, setTurmaFiltro] = useState('')
  const [status, setStatus] = useState<FiltroStatus>('')
  const [gerenciando, setGerenciando] = useState(false)

  const totalAlunos = turmas.reduce((n, t) => n + t.alunos.length, 0)
  const totalConfirmados = turmas.reduce(
    (n, t) => n + t.alunos.filter((a) => confirmadosHoje.has(a.id)).length,
    0,
  )

  /** Turmas com os alunos já reduzidos pelos três filtros da barra. */
  const visiveis = useMemo(() => {
    const termo = normalizar(busca.trim())
    return turmas
      .filter((t) => !turmaFiltro || t.id === turmaFiltro)
      .map((t) => ({
        turma: t,
        alunos: t.alunos.filter((a) => {
          if (termo && !normalizar(a.nome).includes(termo)) return false
          const confirmado = confirmadosHoje.has(a.id)
          if (status === 'confirmado' && !confirmado) return false
          if (status === 'pendente' && confirmado) return false
          return true
        }),
      }))
  }, [turmas, turmaFiltro, busca, status, confirmadosHoje])

  function exportarCsv() {
    const linhas = [['Turma', 'Aluno', 'Confirmado']]
    for (const t of turmas)
      for (const a of t.alunos)
        linhas.push([t.nome, a.nome, confirmadosHoje.has(a.id) ? 'Sim' : 'Não'])
    const csv =
      '﻿' +
      linhas.map((l) => l.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `almoco-${dia}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="screen-only">
        <header
          className="sticky top-0 z-50 glass border-b border-gray-200"
          style={{
            borderBottom: '1px solid var(--gray-200)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <div
            className="max-w-app"
            style={{
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--green-50)',
                  border: '1px solid var(--green-200)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Utensils size={20} color="var(--green-600)" aria-hidden="true" />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: 'var(--gray-900)',
                    lineHeight: 1.2,
                  }}
                >
                  Reserva de Almoço
                </div>
                <div
                  style={{ fontSize: 12, color: 'var(--gray-500)', fontWeight: 400 }}
                >
                  CETI Fausto Lustosa
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input
                type="date"
                value={dia}
                onChange={(e) => e.target.value && app.setDia(e.target.value)}
                aria-label="Data da reserva"
                title={dataPorExtenso(dia)}
                style={{
                  fontSize: 12,
                  color: 'var(--gray-600)',
                  background: 'var(--gray-100)',
                  border: '1px solid var(--gray-200)',
                  borderRadius: 20,
                  padding: '5px 12px',
                  outline: 'none',
                }}
              />
              <button onClick={() => setGerenciando(true)} style={botaoCabecalho}>
                <Settings size={15} aria-hidden="true" /> Gerenciar
              </button>
              <button onClick={exportarCsv} style={botaoCabecalho}>
                <Download size={15} aria-hidden="true" /> CSV
              </button>
              <button onClick={() => window.print()} style={botaoCabecalho}>
                <Printer size={15} aria-hidden="true" /> Imprimir (PDF)
              </button>
            </div>
          </div>
        </header>

        <main>
          <section
            className="max-w-app"
            aria-label="Resumo"
            style={{
              paddingTop: '1.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 16,
            }}
          >
            <Cartao rotulo="Total de alunos" valor={totalAlunos} />
            <Cartao rotulo="Confirmados" valor={totalConfirmados} destaque />
            <Cartao
              rotulo="Não confirmados"
              valor={totalAlunos - totalConfirmados}
              atraso="0.2s"
            />
          </section>

          <div
            className="max-w-app animate-fade-in"
            style={{
              padding: '1.5rem 1.5rem 1rem',
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              alignItems: 'center',
              animationDelay: '0.3s',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 0%', minWidth: 220 }}>
              <div
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--gray-400)',
                  pointerEvents: 'none',
                  display: 'flex',
                }}
              >
                <Search size={18} aria-hidden="true" />
              </div>
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar aluno pelo nome…"
                aria-label="Buscar aluno pelo nome"
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 40px',
                  border: '1px solid var(--gray-200)',
                  borderRadius: 'var(--radius)',
                  fontSize: 14,
                  background: 'var(--white)',
                  color: 'var(--gray-900)',
                  boxShadow: 'var(--shadow-sm)',
                  outline: 'none',
                  transition: 'var(--transition)',
                }}
              />
            </div>

            <select
              value={turmaFiltro}
              onChange={(e) => setTurmaFiltro(e.target.value)}
              aria-label="Filtrar por turma"
              style={{ ...seletor, minWidth: 180 }}
            >
              <option value="">Todas as turmas</option>
              {turmas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nome}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as FiltroStatus)}
              aria-label="Filtrar por situação"
              style={{ ...seletor, minWidth: 160 }}
            >
              <option value="">Todos os alunos</option>
              <option value="confirmado">Confirmados</option>
              <option value="pendente">Não confirmados</option>
            </select>
          </div>

          <div className="max-w-app" style={{ paddingBottom: '3rem' }}>
            {visiveis.map(({ turma, alunos }) => (
              <TurmaSection
                key={turma.id}
                turma={turma}
                alunosVisiveis={alunos}
                confirmados={confirmadosHoje}
                onAlternar={app.alternarAluno}
                onDefinirTurma={app.definirTurma}
              />
            ))}
            {turmas.length === 0 && (
              <p style={{ color: 'var(--gray-500)', fontSize: 14 }}>
                Nenhuma turma cadastrada. Use “Gerenciar” para criar a primeira.
              </p>
            )}
          </div>
        </main>
      </div>

      <PrintView turmas={turmas} confirmados={confirmadosHoje} dia={dia} />

      {gerenciando && (
        <GerenciarTurmas
          turmas={turmas}
          onFechar={() => setGerenciando(false)}
          onAdicionarAluno={app.adicionarAluno}
          onRenomearAluno={app.renomearAluno}
          onRemoverAluno={app.removerAluno}
          onAdicionarTurma={app.adicionarTurma}
          onRenomearTurma={app.renomearTurma}
          onRemoverTurma={app.removerTurma}
          onSubstituirTurmas={app.substituirTurmas}
        />
      )}
    </>
  )
}

function Cartao({
  rotulo,
  valor,
  destaque,
  atraso,
}: {
  rotulo: string
  valor: number
  destaque?: boolean
  atraso?: string
}) {
  return (
    <div
      className="animate-fade-in"
      style={{
        background: 'var(--white)',
        borderRadius: 'var(--radius)',
        padding: '1.25rem 1.5rem',
        border: `1px solid ${destaque ? 'var(--green-200)' : 'var(--gray-200)'}`,
        boxShadow: 'var(--shadow)',
        position: 'relative',
        overflow: 'hidden',
        animationDelay: destaque ? '0.1s' : atraso,
      }}
    >
      {destaque && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: 4,
            background: 'var(--green-400)',
          }}
        />
      )}
      <div
        style={{
          fontSize: 12,
          color: 'var(--gray-500)',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: 8,
        }}
      >
        {rotulo}
      </div>
      <div
        style={{
          fontSize: 36,
          fontWeight: 700,
          color: destaque ? 'var(--green-600)' : 'var(--gray-900)',
          lineHeight: 1,
        }}
      >
        {valor}
      </div>
    </div>
  )
}

const botaoCabecalho: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '7px 14px',
  background: 'var(--white)',
  color: 'var(--gray-700)',
  borderRadius: 'var(--radius-sm)',
  fontSize: 13,
  fontWeight: 500,
  transition: 'var(--transition)',
  border: '1px solid var(--gray-200)',
}

const seletor: React.CSSProperties = {
  padding: '10px 14px',
  border: '1px solid var(--gray-200)',
  borderRadius: 'var(--radius)',
  fontSize: 14,
  background: 'var(--white)',
  color: 'var(--gray-900)',
  boxShadow: 'var(--shadow-sm)',
  cursor: 'pointer',
  outline: 'none',
}
