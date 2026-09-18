import { useState, type FormEvent, type ReactNode } from 'react'
import { ler, gravar } from '../lib/storage'

const CHAVE = 'almoco:acesso'

/**
 * Hash SHA-256 da senha de entrada.
 *
 * Guardamos o hash, nunca o texto: assim o valor não fica escrito no
 * repositório nem aparece em uma busca pelo código.
 *
 * Para trocar a senha, gere o hash do novo valor e substitua a linha abaixo:
 *
 *   node -e "crypto.subtle.digest('SHA-256', new TextEncoder().encode('NOVA')).then(b => console.log(Buffer.from(b).toString('hex')))"
 *
 * Depois faça o push — o deploy sai automático.
 */
const SENHA_HASH = 'f61cd35a6d800fb0f116ae5f01c119ac40fb71ffab896ac74abe5a6294dad4da'

async function confere(valor: string): Promise<boolean> {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(valor),
  )
  const hex = [...new Uint8Array(bytes)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return hex === SENHA_HASH
}

/**
 * Tela de entrada do app.
 *
 * ATENCAO: isto e' uma barreira de conveniencia, nao seguranca. A conferencia
 * acontece no navegador, entao qualquer pessoa com o DevTools aberto consegue
 * contornar a tela e ler os dados. O hash protege apenas contra o valor ficar
 * escrito no repositorio — nao transforma isto em autenticacao. Protecao real
 * exige um servidor validando o acesso antes de entregar os dados.
 *
 * A porta aparece sempre: nenhuma configuracao ausente pode faze-la sumir e
 * deixar a lista de alunos exposta.
 */
export function PortaSenha({ children }: { children: ReactNode }) {
  const [liberado, setLiberado] = useState(() => ler<boolean>(CHAVE, false))
  const [valor, setValor] = useState('')
  const [erro, setErro] = useState(false)
  const [conferindo, setConferindo] = useState(false)

  if (liberado) return <>{children}</>

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setConferindo(true)
    if (await confere(valor)) {
      gravar(CHAVE, true)
      setLiberado(true)
    } else {
      setErro(true)
      setConferindo(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      <form
        onSubmit={enviar}
        className="animate-fade-in"
        style={{
          background: 'var(--superficie)',
          border: '1px solid var(--borda)',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow)',
          padding: '2rem',
          width: '100%',
          maxWidth: 380,
          textAlign: 'center',
        }}
      >
        <img
          src="/logo-ceti.jpg"
          alt="Brasão CETI Fausto Lustosa"
          className="marca-logo"
          style={{
            width: 72,
            height: 72,
            objectFit: 'contain',
            display: 'block',
            margin: '0 auto 14px',
          }}
        />
        <h1 style={{ fontSize: 17, margin: '0 0 4px' }}>Reserva de Almoço</h1>
        <p style={{ fontSize: 13, color: 'var(--texto-suave)', margin: '0 0 18px' }}>
          CETI Fausto Lustosa
        </p>
        <input
          type="password"
          value={valor}
          autoFocus
          onChange={(e) => {
            setValor(e.target.value)
            setErro(false)
          }}
          placeholder="Senha de acesso"
          aria-label="Senha de acesso"
          aria-invalid={erro}
          style={{
            width: '100%',
            padding: '10px 14px',
            border: `1px solid ${erro ? 'var(--vermelho-borda)' : 'var(--borda)'}`,
            borderRadius: 'var(--radius)',
            fontSize: 14,
            outline: 'none',
            marginBottom: 12,
          }}
        />
        {erro && (
          <div
            role="alert"
            style={{ color: 'var(--vermelho-texto)', fontSize: 13, marginBottom: 12 }}
          >
            Senha incorreta.
          </div>
        )}
        <button
          type="submit"
          disabled={conferindo}
          style={{
            width: '100%',
            padding: '10px 14px',
            border: '1px solid var(--verde-texto)',
            borderRadius: 'var(--radius)',
            background: 'var(--verde-texto)',
            color: 'var(--superficie)',
            fontSize: 14,
            fontWeight: 600,
            opacity: conferindo ? 0.7 : 1,
          }}
        >
          Entrar
        </button>
      </form>
    </div>
  )
}
