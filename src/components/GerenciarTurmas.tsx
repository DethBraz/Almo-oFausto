import { useRef, useState } from 'react'
import { Download, Plus, Trash2, Upload, X } from 'lucide-react'
import type { Turma } from '../types'
import { ordenarPorNome } from '../lib/texto'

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
 * Edicao da lista de alunos e turmas.
 *
 * E' o que dispensa alterar codigo quando aluno entra ou sai: tudo aqui grava
 * direto no navegador. Exportar/Importar serve de backup e de ponte entre
 * dispositivos, ja que nao ha servidor.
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
  const [novoAluno, setNovoAluno] = useState<Record<string, string>>({})
  const [novaTurma, setNovaTurma] = useState('')
  const [erro, setErro] = useState('')
  const inputArquivo = useRef<HTMLInputElement>(null)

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
      if (
        !Array.isArray(dados) ||
        !dados.every(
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
      ) {
        setErro('Arquivo fora do formato esperado. Use um arquivo gerado por "Exportar".')
        return
      }
      onSubstituirTurmas(dados as Turma[])
    } catch {
      setErro('Não foi possível ler o arquivo. Ele precisa ser um JSON válido.')
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gerenciar turmas e alunos"
      onClick={onFechar}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(17, 24, 39, 0.45)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '2rem 1rem',
        zIndex: 200,
        overflowY: 'auto',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius)',
          boxShadow: '0 20px 40px rgba(16,24,40,0.2)',
          width: '100%',
          maxWidth: 720,
          padding: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 4,
          }}
        >
          <h2 style={{ fontSize: 18, margin: 0 }}>Gerenciar turmas e alunos</h2>
          <button onClick={onFechar} aria-label="Fechar" style={botaoIcone}>
            <X size={18} />
          </button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 0 }}>
          As alterações são salvas neste navegador. Exporte um backup sempre que
          mexer na lista.
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          <button onClick={exportar} style={botaoSecundario}>
            <Download size={15} /> Exportar backup
          </button>
          <button onClick={() => inputArquivo.current?.click()} style={botaoSecundario}>
            <Upload size={15} /> Importar backup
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

        {erro && (
          <div
            role="alert"
            style={{
              background: 'var(--red-50)',
              border: '1px solid var(--red-200)',
              color: 'var(--red-600)',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 12px',
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            {erro}
          </div>
        )}

        {turmas.map((turma) => (
          <section key={turma.id} style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                defaultValue={turma.nome}
                onBlur={(e) => onRenomearTurma(turma.id, e.target.value)}
                aria-label={`Nome da turma ${turma.nome}`}
                style={{ ...campo, fontWeight: 600, flex: 1 }}
              />
              <button
                onClick={() => {
                  if (
                    confirm(
                      `Remover a turma "${turma.nome}" e seus ${turma.alunos.length} aluno(s)?`,
                    )
                  )
                    onRemoverTurma(turma.id)
                }}
                aria-label={`Remover turma ${turma.nome}`}
                style={botaoIcone}
              >
                <Trash2 size={16} color="var(--red-600)" />
              </button>
            </div>

            <div style={{ marginTop: 8, display: 'grid', gap: 6 }}>
              {ordenarPorNome(turma.alunos).map((aluno) => (
                <div key={aluno.id} style={{ display: 'flex', gap: 8 }}>
                  <input
                    defaultValue={aluno.nome}
                    onBlur={(e) => onRenomearAluno(aluno.id, e.target.value)}
                    aria-label={`Nome de ${aluno.nome}`}
                    style={{ ...campo, flex: 1 }}
                  />
                  <button
                    onClick={() => onRemoverAluno(aluno.id)}
                    aria-label={`Remover ${aluno.nome}`}
                    style={botaoIcone}
                  >
                    <Trash2 size={15} color="var(--gray-500)" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                onAdicionarAluno(turma.id, novoAluno[turma.id] ?? '')
                setNovoAluno((v) => ({ ...v, [turma.id]: '' }))
              }}
              style={{ display: 'flex', gap: 8, marginTop: 8 }}
            >
              <input
                value={novoAluno[turma.id] ?? ''}
                onChange={(e) =>
                  setNovoAluno((v) => ({ ...v, [turma.id]: e.target.value }))
                }
                placeholder="Nome do novo aluno…"
                aria-label={`Novo aluno em ${turma.nome}`}
                style={{ ...campo, flex: 1 }}
              />
              <button type="submit" style={botaoSecundario}>
                <Plus size={15} /> Incluir
              </button>
            </form>
          </section>
        ))}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            onAdicionarTurma(novaTurma)
            setNovaTurma('')
          }}
          style={{
            display: 'flex',
            gap: 8,
            borderTop: '1px solid var(--gray-200)',
            paddingTop: 16,
          }}
        >
          <input
            value={novaTurma}
            onChange={(e) => setNovaTurma(e.target.value)}
            placeholder="Nome da nova turma…"
            aria-label="Nova turma"
            style={{ ...campo, flex: 1 }}
          />
          <button type="submit" style={botaoSecundario}>
            <Plus size={15} /> Criar turma
          </button>
        </form>
      </div>
    </div>
  )
}

const campo: React.CSSProperties = {
  padding: '8px 12px',
  border: '1px solid var(--gray-200)',
  borderRadius: 'var(--radius-sm)',
  fontSize: 14,
  color: 'var(--gray-900)',
  background: 'var(--white)',
  outline: 'none',
}

const botaoSecundario: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 13,
  padding: '8px 14px',
  border: '1px solid var(--gray-200)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--white)',
  color: 'var(--gray-700)',
  fontWeight: 500,
}

const botaoIcone: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 6,
  border: '1px solid var(--gray-200)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--white)',
}
