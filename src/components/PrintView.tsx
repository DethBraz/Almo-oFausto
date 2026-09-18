import type { Turma } from '../types'
import { dataPorExtenso } from '../lib/datas'

interface Props {
  turmas: Turma[]
  confirmados: Set<string>
  dia: string
}

/**
 * Layout de papel: lista apenas os alunos confirmados, agrupados por turma,
 * com coluna de assinatura. No app original esta area existia mas estava
 * vazia; aqui ela gera a folha que a cozinha realmente usa.
 */
export function PrintView({ turmas, confirmados, dia }: Props) {
  const porTurma = turmas
    .map((t) => ({ ...t, alunos: t.alunos.filter((a) => confirmados.has(a.id)) }))
    .filter((t) => t.alunos.length > 0)

  const total = porTurma.reduce((n, t) => n + t.alunos.length, 0)

  return (
    <div className="print-view">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
        <img
          src="/logo-ceti.jpg"
          alt=""
          style={{ width: 46, height: 46, objectFit: 'contain' }}
        />
        <h1 style={{ fontSize: 18, margin: 0 }}>
          Reserva de Almoço — CETI Fausto Lustosa
        </h1>
      </div>
      <div style={{ fontSize: 12, marginBottom: 4 }}>{dataPorExtenso(dia)}</div>
      <div style={{ fontSize: 12, marginBottom: 16, fontWeight: 700 }}>
        Total de refeições: {total}
      </div>

      {total === 0 && <p style={{ fontSize: 12 }}>Nenhum aluno confirmado.</p>}

      {porTurma.map((turma) => (
        <section key={turma.id} style={{ marginBottom: 20, breakInside: 'avoid' }}>
          <h2 style={{ fontSize: 13, margin: '0 0 6px' }}>
            {turma.nome} — {turma.alunos.length}
          </h2>
          <table
            style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}
          >
            <thead>
              <tr>
                <th style={cel(28)}>#</th>
                <th style={{ ...cel(), textAlign: 'left' }}>Aluno</th>
                <th style={cel(180)}>Assinatura</th>
              </tr>
            </thead>
            <tbody>
              {turma.alunos.map((aluno, i) => (
                <tr key={aluno.id}>
                  <td style={cel(28)}>{i + 1}</td>
                  <td style={{ ...cel(), textAlign: 'left' }}>{aluno.nome}</td>
                  <td style={{ ...cel(180), height: 22 }} />
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      <div
        style={{
          marginTop: 18,
          paddingTop: 8,
          borderTop: '1px solid #ccc',
          fontSize: 9,
          color: '#666',
          textAlign: 'center',
        }}
      >
        Reserva de Almoço — CETI Fausto Lustosa · Desenvolvido por Deusdeth Braz
      </div>
    </div>
  )
}

function cel(largura?: number): React.CSSProperties {
  return {
    border: '1px solid #999',
    padding: '3px 6px',
    width: largura,
    textAlign: 'center',
  }
}
