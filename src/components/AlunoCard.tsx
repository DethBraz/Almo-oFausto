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
        padding: '10px 14px',
        minHeight: 56,
        background: confirmado ? 'var(--verde-fundo)' : 'var(--superficie)',
        border: `1px solid ${confirmado ? 'var(--verde-borda-media)' : 'var(--borda)'}`,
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
          background: confirmado ? 'var(--verde)' : 'transparent',
          transition: 'var(--transition)',
        }}
      />
      {/*
        O nome ocupa ate' duas linhas em vez de ser cortado com reticencias.
        Numa lista de chamada, "ANA PAULA ALVES RODRIG…" e "ANA PAULA ALVES
        RODRIGUES SOUSA" seriam indistinguiveis — e marcar o aluno errado e' o
        erro que este app existe para evitar.
      */}
      <div
        style={{
          fontSize: 14,
          fontWeight: 500,
          color: 'var(--texto)',
          flex: '1 1 0%',
          minWidth: 0,
          lineHeight: 1.3,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {aluno.nome}
      </div>
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          border: `1.5px solid ${confirmado ? 'var(--verde)' : 'var(--borda-media)'}`,
          background: confirmado ? 'var(--verde)' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'var(--transition)',
        }}
      >
        <Check
          size={14}
          color="var(--superficie)"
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
