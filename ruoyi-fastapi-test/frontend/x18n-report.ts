export interface CliReport {
  errors: unknown[]
  diagnostics: { code: string; locale?: string; key?: string; file?: string }[]
  data: { projects: { name: string; coverage: { total: number; missing: number }[] }[] }
}
