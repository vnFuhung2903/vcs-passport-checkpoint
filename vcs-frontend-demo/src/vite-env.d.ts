/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly AUTH_API_URL: string
  readonly CONTAINER_API_URL: string
  readonly USER_API_URL: string
  readonly REPORT_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
