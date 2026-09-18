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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--gray-900)' }}>
            {turma.nome}
          </div>
          <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 4 }}>
            <span style={{ color: 'var(--green-600)', fontWeight: 600 }}>
              {totalConfirmados}
            </span>{' '}
            de {turma.alunos.length} confirmados
            {filtrando && ` · exibindo ${alunosVisiveis.length}`}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => onDefinirTurma(turma.id, true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              padding: '6px 14px',
              border: '1px solid var(--green-300)',
              borderRadius: 'var(--radius)',
              background: 'var(--green-50)',
              color: 'var(--green-700)',
              fontWeight: 500,
              transition: 'var(--transition)',
            }}
          >
            <CircleCheck size={16} aria-hidden="true" /> Marcar todos
          </button>
          <button
            onClick={() => onDefinirTurma(turma.id, false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              padding: '6px 14px',
              border: '1px solid var(--gray-200)',
              borderRadius: 'var(--radius)',
              background: 'var(--white)',
              color: 'var(--gray-600)',
              fontWeight: 500,
              transition: 'var(--transition)',
            }}
          >
            <CircleOff size={16} aria-hidden="true" /> Desmarcar
          </button>
        </div>
      </div>

      {alunosVisiveis.length === 0 ? (
        <div style={{ fontSize: 13, color: 'var(--gray-500)', padding: '8px 0' }}>
          Nenhum aluno desta turma corresponde aos filtros.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: 12,
          }}
        >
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
        style={{ height: 1, background: 'var(--gray-200)', margin: '1.5rem 0' }}
      />
    </div>
  )
}
