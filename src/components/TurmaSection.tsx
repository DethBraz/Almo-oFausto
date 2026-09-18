import { CircleCheck, CircleOff } from 'lucide-react'
import type { Aluno, Turma } from '../types'
import { AlunoCard } from './AlunoCard'

interface Props {
  turma: Turma
  alunosVisiveis: Aluno[]
  confirmados: Set<string>
  onAlternar: (id: string) => void
  onDefinirTurma: (turmaId: string, confirmar: boolean) => void
}

export function TurmaSection({
  turma,
  alunosVisiveis,
  confirmados,
  onAlternar,
  onDefinirTurma,
}: Props) {
  const totalConfirmados = turma.alunos.filter((a) => confirmados.has(a.id)).length
  const filtrando = alunosVisiveis.length !== turma.alunos.length

  return (
    <div className="animate-fade-in" style={{ marginBottom: '2.5rem' }}>
      <div className="turma__cabecalho">
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--texto)' }}>
            {turma.nome}
          </div>
          <div style={{ fontSize: 13, color: 'var(--texto-suave)', marginTop: 4 }}>
            <span style={{ color: 'var(--verde-texto)', fontWeight: 600 }}>
              {totalConfirmados}
            </span>{' '}
            de {turma.alunos.length} confirmados
            {filtrando && ` · exibindo ${alunosVisiveis.length}`}
          </div>
        </div>
        <div className="turma__acoes">
          <button
            className="botao"
            onClick={() => onDefinirTurma(turma.id, true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              padding: '6px 14px',
              border: '1px solid var(--verde-borda-media)',
              borderRadius: 'var(--radius)',
              background: 'var(--verde-fundo)',
              color: 'var(--verde-texto-forte)',
              fontWeight: 500,
              transition: 'var(--transition)',
            }}
          >
            <CircleCheck size={16} aria-hidden="true" /> Marcar todos
          </button>
          <button
            className="botao"
            onClick={() => onDefinirTurma(turma.id, false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              padding: '6px 14px',
              border: '1px solid var(--borda)',
              borderRadius: 'var(--radius)',
              background: 'var(--superficie)',
              color: 'var(--texto-medio)',
              fontWeight: 500,
              transition: 'var(--transition)',
            }}
          >
            <CircleOff size={16} aria-hidden="true" /> Desmarcar
          </button>
        </div>
      </div>

      {alunosVisiveis.length === 0 ? (
        <div style={{ fontSize: 13, color: 'var(--texto-suave)', padding: '8px 0' }}>
          Nenhum aluno desta turma corresponde aos filtros.
        </div>
      ) : (
        <div className="alunos-grid">
          {alunosVisiveis.map((aluno) => (
            <AlunoCard
              key={aluno.id}
              aluno={aluno}
              confirmado={confirmados.has(aluno.id)}
              onAlternar={onAlternar}
            />
          ))}
        </div>
      )}

      <div
        style={{ height: 1, background: 'var(--borda)', margin: '1.5rem 0' }}
      />
    </div>
  )
}
