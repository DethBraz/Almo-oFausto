/**
 * Leitura/escrita em localStorage tolerante a falha.
 *
 * O acesso pode lançar em janela anônima ou com cookies bloqueados, e nesse
 * caso o app precisa continuar funcionando (sem persistir) em vez de quebrar.
 */
export function ler<T>(chave: string, padrao: T): T {
  try {
    const bruto = localStorage.getItem(chave)
    return bruto ? (JSON.parse(bruto) as T) : padrao
  } catch {
    return padrao
  }
}

export function gravar(chave: string, valor: unknown): void {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* sem persistência disponível — segue em memória */
  }
}
