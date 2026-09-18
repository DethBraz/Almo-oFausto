/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SENHA_ACESSO?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
