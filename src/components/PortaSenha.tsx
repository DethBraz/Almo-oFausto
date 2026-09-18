import { useState, type FormEvent, type ReactNode } from 'react'
import { ler, gravar } from '../lib/storage'

const CHAVE = 'almoco:acesso'

/**
 * Senha usada quando VITE_SENHA_ACESSO nao esta definida no build.
 *
 * Isto nao e' um segredo guardado no codigo: como a conferencia acontece no
 * navegador, a senha vai dentro do pacote JavaScript de qualquer maneira e e'
 * legivel por quem abrir o DevTools. Mante-la aqui existe por outro motivo —
 * garantir que a porta nunca desapareca porque uma variavel de ambiente
 * faltou. A versao anterior, nesse caso, liberava o app inteiro em silencio.
 *
 * Para trocar a senha sem mexer no codigo, defina VITE_SENHA_ACESSO no
 * Vercel: ela tem precedencia sobre este valor.
 */
const SENHA_PADRAO = '1949fausto'

/**
 * Tela de senha do app.
 *
 * ATENCAO: isto e' uma barreira de conveniencia, nao seguranca. A senha viaja
 * no pacote JavaScript e fica visivel para quem abrir o DevTools. Serve para
 * evitar que a pagina seja usada por engano, nao para proteger dado sensivel.
 * Protecao real exigiria autenticacao no servidor.
 */
export function PortaSenha({ children }: { children: ReactNode }) {
  const esperada = import.meta.env.VITE_SENHA_ACESSO?.trim() || SENHA_PADRAO
  const [liberado, setLiberado] = useState(() => ler<boolean>(CHAVE, false))
  const [valor, setValor] = useState('')
  const [erro, setErro] = useState(false)

  if (liberado) return <>{children}</>

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (valor === esperada) {
      gravar(CHAVE, true)
      setLiberado(true)
    } else {
      setErro(true)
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
          background: 'var(--white)',
          border: '1px solid var(--gray-200)',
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
          style={{
            width: 72,
            height: 72,
            objectFit: 'contain',
            display: 'block',
            margin: '0 auto 14px',
          }}
        />
        <h1 style={{ fontSize: 17, margin: '0 0 4px' }}>Reserva de Almoço</h1>
        <p style={{ fontSize: 13, color: 'var(--gray-500)', margin: '0 0 18px' }}>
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
            border: `1px solid ${erro ? 'var(--red-200)' : 'var(--gray-200)'}`,
            borderRadius: 'var(--radius)',
            fontSize: 14,
            outline: 'none',
            marginBottom: 12,
          }}
        />
        {erro && (
          <div
            role="alert"
            style={{ color: 'var(--red-600)', fontSize: 13, marginBottom: 12 }}
          >
            Senha incorreta.
          </div>
        )}
        <button
          type="submit"
          style={{
            width: '100%',
            padding: '10px 14px',
            border: '1px solid var(--green-600)',
            borderRadius: 'var(--radius)',
            background: 'var(--green-600)',
            color: 'var(--white)',
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Entrar
        </button>
      </form>
    </div>
  )
}
