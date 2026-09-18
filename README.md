# Reserva de Almoço — CETI Fausto Lustosa

Controle diário de quantos alunos vão almoçar na escola. O funcionário marca os
alunos presentes, acompanha o total em tempo real e imprime a lista que vai para
a cozinha.

Aplicação React + TypeScript com Vite. Não há servidor nem banco de dados: os
dados ficam no navegador do próprio dispositivo (`localStorage`).

## Rodando localmente

```bash
npm install
npm run dev
```

Build de produção e conferência local:

```bash
npm run build
npm run preview
```

## Funcionalidades

**Reserva do dia**

- Marcação individual por aluno, clicando no cartão (funciona também por teclado)
- "Marcar todos" / "Desmarcar" por turma
- Contadores de total, confirmados e não confirmados
- Busca por nome, ignorando acentuação e maiúsculas
- Filtro por turma e por situação (confirmado / não confirmado)
- Seletor de data: cada dia guarda sua própria lista, e dias anteriores podem ser
  consultados e corrigidos

**Lista de alunos**

- Tela "Gerenciar": incluir, renomear e remover alunos e turmas pela interface,
  sem alterar código nem refazer o deploy
- Exportar e importar backup em JSON
- Remover um aluno também o retira das reservas já gravadas, para não inflar a
  contagem de dias passados

**Interface**

- Layout adaptado a telefone, tablet e desktop, verificado de 320px a 1280px
  sem rolagem horizontal
- No telefone o cabeçalho rola junto com a página e a barra de filtros fica
  presa no topo: é ela que se usa enquanto se percorre a lista
- Alvos de toque com no mínimo 44px em telas sem mouse (`@media (pointer: coarse)`)
- Barra de progresso com a proporção de confirmados do dia
- Nomes longos ocupam duas linhas em vez de serem cortados — numa chamada,
  dois nomes parecidos precisam ser distinguíveis

**Saída**

- "Imprimir (PDF)" gera folha com os confirmados agrupados por turma, com
  numeração, total de refeições e coluna de assinatura
- Exportação em CSV do dia, com separador `;` e BOM para abrir direto no Excel

## Onde os dados ficam

| Chave (`localStorage`) | Conteúdo |
| --- | --- |
| `almoco:turmas` | Turmas e alunos |
| `almoco:reservas` | Confirmações por data (`{ "2026-09-18": ["des1a-001", …] }`) |
| `almoco:acesso` | Marca que a senha já foi informada neste navegador |

Turmas e reservas são gravadas separadamente de propósito: editar a lista de
alunos não apaga o histórico de confirmações.

`src/data/turmasIniciais.ts` é apenas a semente usada na **primeira** execução.
Depois disso a lista vive no navegador, e alterar esse arquivo não muda o que já
está salvo. Para redefinir a lista em um dispositivo, use "Importar backup".

### Limitação importante

Como não há servidor, **os dados não são compartilhados entre dispositivos nem
entre navegadores**. Cada aparelho tem a sua própria lista. Se mais de uma pessoa
precisa lançar as reservas, ou se os dados precisam sobreviver à limpeza do
navegador, o próximo passo é um backend — veja "Próximos passos".

## Senha de acesso

Definida na constante `SENHA`, em `src/components/PortaSenha.tsx`. Para trocar,
altere a linha e faça o push — o deploy sai automático.

Ela fica no código de propósito. Como a conferência acontece no navegador, seu
valor vai dentro do pacote JavaScript publicado de qualquer forma e é legível
por quem abrir o DevTools; mantê-la numa variável de ambiente não escondia nada
e só acrescentava uma peça de configuração para desalinhar entre o painel do
Vercel e o build.

> Consequência prática: ela **não protege os dados**, apenas evita que a página
> seja usada por engano. Proteção real depende de autenticação no servidor —
> veja "Próximos passos".

## Deploy

Projeto Vite padrão, detectado automaticamente pelo Vercel:

- Build: `npm run build`
- Diretório de saída: `dist`

## Próximos passos possíveis

- Backend (Supabase, Vercel Postgres) para compartilhar os dados entre
  dispositivos e permitir acesso simultâneo
- Login por usuário, substituindo a senha única
- Relatório mensal com média de refeições por dia e por turma
- Importação de turma a partir de planilha CSV
