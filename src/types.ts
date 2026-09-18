export interface Aluno {
  id: string
  nome: string
}

export interface Turma {
  id: string
  nome: string
  alunos: Aluno[]
}

/** Confirmações de um dia: `{ '2026-09-18': ['des1a-001', ...] }` */
export type Reservas = Record<string, string[]>

export type FiltroStatus = '' | 'confirmado' | 'pendente'
