import { Check } from 'lucide-react'
import type { Aluno } from '../types'

interface Props {
  aluno: Aluno
  confirmado: boolean
  onAlternar: (id: string) => void
}

/**
 * Cartao clicavel de um aluno. Usa role="checkbox" em vez de <input> para
 * manter o visual do cartao inteiro como area de clique, mantendo teclado e
 * leitor de tela funcionando (Espaco/Enter alternam).
 */
export function AlunoCard({ aluno, confirmado, onAlternar }: Props) {
  return (
    <div
      role="checkbox"
      aria-checked={confirmado}
      aria-label={aluno.nome}
      tabIndex={0}
      title={aluno.nome}
      onClick={() => onAlternar(aluno.id)}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onAlternar(aluno.id)
        }
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 14px',
        background: confirmado ? 'var(--green-50)' : 'var(--white)',
        border: `1px solid ${confirmado ? 'var(--green-300)' : 'var(--gray-200)'}`,
        borderRadius: 'var(--radius)',
        cursor: 'pointer',
        userSelect: 'none',
        transition: 'var(--transition)',
        boxShadow: 'var(--shadow-sm)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          background: confirmado ? 'var(--green-400)' : 'transparent',
          transition: 'var(--transition)',
        }}
      />
      <div
        style={{
          fontSize: 14,
          fontWeight: 500,
          color: 'var(--gray-900)',
          flex: '1 1 0%',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          lineHeight: 1.3,
        }}
      >
        {aluno.nome}
      </div>
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          border: `1.5px solid ${confirmado ? 'var(--green-400)' : 'var(--gray-300)'}`,
          background: confirmado ? 'var(--green-400)' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'var(--transition)',
        }}
      >
        <Check
          size={14}
          color="var(--white)"
          strokeWidth={3}
          style={{
            opacity: confirmado ? 1 : 0,
            transform: confirmado ? 'scale(1)' : 'scale(0.5)',
            transition: 'var(--transition)',
          }}
        />
      </div>
    </div>
  )
}
