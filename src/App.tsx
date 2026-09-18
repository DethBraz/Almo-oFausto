import { useMemo, useState } from 'react'
import { Download, Moon, Printer, Search, Settings, Sun } from 'lucide-react'
import type { FiltroStatus } from './types'
import { useAlmoco } from './hooks/useAlmoco'
import { useTema } from './hooks/useTema'
import { dataPorExtenso } from './lib/datas'
import { normalizar } from './lib/texto'
import { TurmaSection } from './components/TurmaSection'
import { PrintView } from './components/PrintView'
import { GerenciarTurmas } from './components/GerenciarTurmas'

export default function App() {
  const app = useAlmoco()
  const tema = useTema()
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
  const percentual = totalAlunos ? (totalConfirmados / totalAlunos) * 100 : 0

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
          className="glass cabecalho"
          style={{
            borderBottom: '1px solid var(--borda)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <div className="max-w-app cabecalho__interno">
            <div className="cabecalho__marca">
              <img
                src="/logo-ceti.jpg"
                alt="Brasão CETI Fausto Lustosa"
                className="marca-logo"
                style={{
                  width: 38,
                  height: 38,
                  objectFit: 'contain',
                  borderRadius: 'var(--radius-sm)',
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div className="cabecalho__titulo">Reserva de Almoço</div>
                <div className="cabecalho__subtitulo">CETI Fausto Lustosa</div>
              </div>
            </div>

            <div className="cabecalho__acoes">
              <button
                className="botao"
                onClick={tema.alternar}
                aria-label={
                  tema.escuro ? 'Mudar para tema claro' : 'Mudar para tema escuro'
                }
                title={tema.escuro ? 'Tema claro' : 'Tema escuro'}
                style={botaoCabecalho}
              >
                {tema.escuro ? (
                  <Sun size={16} aria-hidden="true" />
                ) : (
                  <Moon size={16} aria-hidden="true" />
                )}
              </button>
              <button
                className="botao"
                onClick={() => setGerenciando(true)}
                aria-label="Gerenciar turmas e alunos"
                style={botaoCabecalho}
              >
                <Settings size={16} aria-hidden="true" />
                <span className="rotulo">Gerenciar</span>
              </button>
              <button
                className="botao"
                onClick={exportarCsv}
                aria-label="Exportar planilha CSV"
                style={botaoCabecalho}
              >
                <Download size={16} aria-hidden="true" />
                <span className="rotulo">CSV</span>
              </button>
              <button
                className="botao"
                onClick={() => window.print()}
                aria-label="Imprimir lista em PDF"
                style={botaoCabecalho}
              >
                <Printer size={16} aria-hidden="true" />
                <span className="rotulo">Imprimir</span>
              </button>
            </div>
          </div>
        </header>

        <main>
          <section className="max-w-app resumo" aria-label="Resumo do dia">
            <Cartao rotulo="Total de alunos" valor={totalAlunos} />
            <Cartao rotulo="Confirmados" valor={totalConfirmados} destaque />
            <Cartao rotulo="Não confirmados" valor={totalAlunos - totalConfirmados} />
          </section>

          <div className="max-w-app" style={{ marginTop: 12 }}>
            <div
              className="progresso"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={totalAlunos}
              aria-valuenow={totalConfirmados}
              aria-label={`${totalConfirmados} de ${totalAlunos} alunos confirmados`}
            >
              <div
                className="progresso__preenchimento"
                style={{ width: `${percentual}%` }}
              />
            </div>
          </div>

          <div className="max-w-app filtros animate-fade-in">
            <input
              type="date"
              className="filtros__data"
              value={dia}
              onChange={(e) => e.target.value && app.setDia(e.target.value)}
              aria-label="Data da reserva"
              title={dataPorExtenso(dia)}
            />
            <div className="filtros__busca">
              <div
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--texto-tenue)',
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
                  border: '1px solid var(--borda)',
                  borderRadius: 'var(--radius)',
                  fontSize: 14,
                  background: 'var(--superficie)',
                  color: 'var(--texto)',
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
              style={seletor}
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
              style={seletor}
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
              <p style={{ color: 'var(--texto-suave)', fontSize: 14 }}>
                Nenhuma turma cadastrada. Use “Gerenciar” para criar a primeira.
              </p>
            )}
          </div>
        </main>

        <footer
          style={{
            borderTop: '1px solid var(--borda)',
            padding: '1.25rem 0 2rem',
            marginTop: '1rem',
          }}
        >
          <div
            className="max-w-app"
            style={{
              fontSize: 12,
              color: 'var(--texto-suave)',
              display: 'flex',
              gap: 6,
              flexWrap: 'wrap',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            <span>Reserva de Almoço · CETI Fausto Lustosa</span>
            <span aria-hidden="true">·</span>
            <span>
              Desenvolvido por{' '}
              <strong style={{ color: 'var(--texto-medio)', fontWeight: 600 }}>
                Deusdeth Braz
              </strong>
            </span>
          </div>
        </footer>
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
}: {
  rotulo: string
  valor: number
  destaque?: boolean
}) {
  return (
    <div
      className="resumo__cartao animate-fade-in"
      style={destaque ? { borderColor: 'var(--verde-borda)' } : undefined}
    >
      {destaque && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: 4,
            background: 'var(--verde)',
          }}
        />
      )}
      <div className="resumo__rotulo">{rotulo}</div>
      <div
        className="resumo__valor"
        style={destaque ? { color: 'var(--verde-texto)' } : undefined}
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
  background: 'var(--superficie)',
  color: 'var(--texto-forte)',
  borderRadius: 'var(--radius-sm)',
  fontSize: 13,
  fontWeight: 500,
  transition: 'var(--transition)',
  border: '1px solid var(--borda)',
}

const seletor: React.CSSProperties = {
  padding: '10px 14px',
  border: '1px solid var(--borda)',
  borderRadius: 'var(--radius)',
  fontSize: 14,
  background: 'var(--superficie)',
  color: 'var(--texto)',
  boxShadow: 'var(--shadow-sm)',
  cursor: 'pointer',
  outline: 'none',
}
