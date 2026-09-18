import { useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  Download,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import type { Turma } from '../types'
import { normalizar, ordenarPorNome } from '../lib/texto'

interface Props {
  turmas: Turma[]
  onFechar: () => void
  onAdicionarAluno: (turmaId: string, nome: string) => void
  onRenomearAluno: (alunoId: string, nome: string) => void
  onRemoverAluno: (alunoId: string) => void
  onAdicionarTurma: (nome: string) => void
  onRenomearTurma: (turmaId: string, nome: string) => void
  onRemoverTurma: (turmaId: string) => void
  onSubstituirTurmas: (turmas: Turma[]) => void
}

/**
 * Edição da lista de turmas e alunos.
 *
 * É o que dispensa mexer em código quando aluno entra ou sai: tudo aqui grava
 * direto no navegador. Exportar/Importar serve de backup e de ponte entre
 * dispositivos, já que não há servidor.
 *
 * Cada turma é uma seção recolhida por padrão — com 191 alunos, abrir tudo de
 * uma vez torna a tela inutilizável. A busca no topo procura em todas as
 * turmas e abre sozinha as que tiverem resultado.
 */
export function GerenciarTurmas({
  turmas,
  onFechar,
  onAdicionarAluno,
  onRenomearAluno,
  onRemoverAluno,
  onAdicionarTurma,
  onRenomearTurma,
  onRemoverTurma,
  onSubstituirTurmas,
}: Props) {
  const [abertas, setAbertas] = useState<Set<string>>(new Set())
  const [busca, setBusca] = useState('')
  const [novoAluno, setNovoAluno] = useState<Record<string, string>>({})
  const [novaTurma, setNovaTurma] = useState('')
  const [erro, setErro] = useState('')
  const inputArquivo = useRef<HTMLInputElement>(null)

  const termo = normalizar(busca.trim())
  const totalAlunos = turmas.reduce((n, t) => n + t.alunos.length, 0)

  /** Turmas já com os alunos reduzidos pela busca. */
  const visiveis = useMemo(
    () =>
      turmas.map((t) => ({
        turma: t,
        alunos: ordenarPorNome(
          termo ? t.alunos.filter((a) => normalizar(a.nome).includes(termo)) : t.alunos,
        ),
      })),
    [turmas, termo],
  )

  const achados = visiveis.reduce((n, v) => n + (termo ? v.alunos.length : 0), 0)

  function alternar(id: string) {
    setAbertas((s) => {
      const p = new Set(s)
      if (!p.delete(id)) p.add(id)
      return p
    })
  }

  function exportar() {
    const blob = new Blob([JSON.stringify(turmas, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `turmas-almoco-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function importar(arquivo: File) {
    setErro('')
    try {
      const dados = JSON.parse(await arquivo.text())
      const valido =
        Array.isArray(dados) &&
        dados.every(
          (t) =>
            typeof t?.id === 'string' &&
            typeof t?.nome === 'string' &&
            Array.isArray(t?.alunos) &&
            t.alunos.every(
              (a: unknown) =>
                typeof (a as { id?: unknown })?.id === 'string' &&
                typeof (a as { nome?: unknown })?.nome === 'string',
            ),
        )
      if (!valido) {
        setErro('Arquivo fora do formato esperado. Use um gerado por "Exportar".')
        return
      }
      const qtd = (dados as Turma[]).reduce((n, t) => n + t.alunos.length, 0)
      if (
        !confirm(
          `Substituir a lista atual (${turmas.length} turmas, ${totalAlunos} alunos) ` +
            `pela do arquivo (${dados.length} turmas, ${qtd} alunos)?`,
        )
      )
        return
      onSubstituirTurmas(dados as Turma[])
    } catch {
      setErro('Não foi possível ler o arquivo. Ele precisa ser um JSON válido.')
    }
  }

  return (
    <div
      className="gerenciar__fundo"
      role="dialog"
      aria-modal="true"
      aria-label="Gerenciar turmas e alunos"
      onClick={onFechar}
    >
      <div className="gerenciar__painel" onClick={(e) => e.stopPropagation()}>
        <div className="gerenciar__topo">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, margin: 0 }}>Turmas e alunos</h2>
              <p
                style={{
                  fontSize: 12,
                  color: 'var(--texto-suave)',
                  margin: '3px 0 0',
                }}
              >
                {turmas.length} turmas · {totalAlunos} alunos · salvo neste navegador
              </p>
            </div>
            <button
              className="gerenciar__icone"
              onClick={onFechar}
              aria-label="Fechar"
              style={{ color: 'var(--texto-suave)' }}
            >
              <X size={18} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 8,
              margin: '12px 0 10px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 180px', minWidth: 0 }}>
              <div
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--texto-tenue)',
                  pointerEvents: 'none',
                  display: 'flex',
                }}
              >
                <Search size={16} aria-hidden="true" />
              </div>
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar aluno em todas as turmas…"
                aria-label="Buscar aluno em todas as turmas"
                style={{ ...campo, width: '100%', paddingLeft: 34 }}
              />
            </div>
            <button className="botao" onClick={exportar} style={botaoSecundario}>
              <Download size={15} aria-hidden="true" />
              <span>Exportar</span>
            </button>
            <button
              className="botao"
              onClick={() => inputArquivo.current?.click()}
              style={botaoSecundario}
            >
              <Upload size={15} aria-hidden="true" />
              <span>Importar</span>
            </button>
            <input
              ref={inputArquivo}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void importar(f)
                e.target.value = ''
              }}
            />
          </div>

          {termo && (
            <p
              style={{
                fontSize: 12,
                color: 'var(--texto-suave)',
                margin: '0 0 10px',
              }}
            >
              {achados === 0
                ? 'Nenhum aluno encontrado.'
                : `${achados} aluno${achados > 1 ? 's' : ''} encontrado${achados > 1 ? 's' : ''}.`}
            </p>
          )}

          {erro && (
            <div
              role="alert"
              style={{
                background: 'var(--vermelho-fundo)',
                border: '1px solid var(--vermelho-borda)',
                color: 'var(--vermelho-texto)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 12px',
                fontSize: 13,
                marginBottom: 10,
              }}
            >
              {erro}
            </div>
          )}
        </div>

        <div className="gerenciar__corpo">
          {visiveis.map(({ turma, alunos }) => {
            // Durante a busca, as turmas com resultado abrem sozinhas.
            const aberta = termo ? alunos.length > 0 : abertas.has(turma.id)
            if (termo && alunos.length === 0) return null

            return (
              <section key={turma.id} className="gerenciar__turma">
                <div className="gerenciar__turma-topo">
                  <button
                    className="gerenciar__expandir"
                    onClick={() => !termo && alternar(turma.id)}
                    aria-expanded={aberta}
                    disabled={!!termo}
                  >
                    {aberta ? (
                      <ChevronDown size={16} aria-hidden="true" />
                    ) : (
                      <ChevronRight size={16} aria-hidden="true" />
                    )}
                    <span
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {turma.nome}
                    </span>
                  </button>
                  <span className="gerenciar__contagem">
                    {turma.alunos.length}
                    {termo && alunos.length !== turma.alunos.length
                      ? ` · ${alunos.length} achados`
                      : ''}
                  </span>
                  <button
                    className="gerenciar__icone"
                    aria-label={`Remover turma ${turma.nome}`}
                    onClick={() => {
                      if (
                        confirm(
                          `Remover a turma "${turma.nome}" e seus ${turma.alunos.length} aluno(s)?`,
                        )
                      )
                        onRemoverTurma(turma.id)
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {aberta && (
                  <>
                    <div className="gerenciar__alunos">
                      {/*
                        O nome repete o do cabecalho de proposito: la' ele e' o
                        botao que abre a secao, aqui e' o campo que renomeia. O
                        rotulo acima evita que pareca duplicacao sem funcao.
                      */}
                      <label className="gerenciar__rotulo">Nome da turma</label>
                      <input
                        key={`nome-${turma.id}`}
                        defaultValue={turma.nome}
                        onBlur={(e) => onRenomearTurma(turma.id, e.target.value)}
                        aria-label={`Nome da turma ${turma.nome}`}
                        className="gerenciar__campo"
                        style={{ fontWeight: 600, marginBottom: 6 }}
                      />
                      <label className="gerenciar__rotulo">
                        Alunos ({turma.alunos.length})
                      </label>
                      {alunos.map((aluno) => (
                        <div key={aluno.id} className="gerenciar__linha">
                          <input
                            defaultValue={aluno.nome}
                            onBlur={(e) => onRenomearAluno(aluno.id, e.target.value)}
                            aria-label={`Nome de ${aluno.nome}`}
                            className="gerenciar__campo"
                          />
                          <button
                            className="gerenciar__icone"
                            aria-label={`Remover ${aluno.nome}`}
                            onClick={() => {
                              if (confirm(`Remover ${aluno.nome} da lista?`))
                                onRemoverAluno(aluno.id)
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                      {alunos.length === 0 && (
                        <p
                          style={{
                            fontSize: 13,
                            color: 'var(--texto-suave)',
                            padding: '6px 10px',
                            margin: 0,
                          }}
                        >
                          Turma sem alunos.
                        </p>
                      )}
                    </div>

                    {!termo && (
                      <form
                        className="gerenciar__novo"
                        onSubmit={(e) => {
                          e.preventDefault()
                          onAdicionarAluno(turma.id, novoAluno[turma.id] ?? '')
                          setNovoAluno((v) => ({ ...v, [turma.id]: '' }))
                        }}
                      >
                        <input
                          value={novoAluno[turma.id] ?? ''}
                          onChange={(e) =>
                            setNovoAluno((v) => ({ ...v, [turma.id]: e.target.value }))
                          }
                          placeholder="Nome do novo aluno…"
                          aria-label={`Novo aluno em ${turma.nome}`}
                          style={{ ...campo, flex: 1, minWidth: 0 }}
                        />
                        <button type="submit" className="botao" style={botaoSecundario}>
                          <Plus size={15} aria-hidden="true" />
                          <span>Incluir</span>
                        </button>
                      </form>
                    )}
                  </>
                )}
              </section>
            )
          })}

          {!termo && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                onAdicionarTurma(novaTurma)
                setNovaTurma('')
              }}
              style={{
                display: 'flex',
                gap: 8,
                borderTop: '1px solid var(--borda)',
                paddingTop: 14,
                marginTop: 14,
              }}
            >
              <input
                value={novaTurma}
                onChange={(e) => setNovaTurma(e.target.value)}
                placeholder="Nome da nova turma…"
                aria-label="Nova turma"
                style={{ ...campo, flex: 1, minWidth: 0 }}
              />
              <button type="submit" className="botao" style={botaoSecundario}>
                <Plus size={15} aria-hidden="true" />
                <span>Criar turma</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

const campo: React.CSSProperties = {
  padding: '9px 12px',
  border: '1px solid var(--borda)',
  borderRadius: 'var(--radius-sm)',
  fontSize: 14,
  color: 'var(--texto)',
  background: 'var(--superficie)',
  outline: 'none',
}

const botaoSecundario: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 13,
  padding: '9px 14px',
  border: '1px solid var(--borda)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--superficie)',
  color: 'var(--texto-forte)',
  fontWeight: 500,
  whiteSpace: 'nowrap',
}
