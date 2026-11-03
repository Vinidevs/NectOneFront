import axios from 'axios'

/**
 * Lê o corpo de erro padrão do backend (`{ message, issues }`, ver errorHandler)
 * sem precisar repetir o `axios.isAxiosError` + checagem de tipo em cada tela.
 */
export function lerErroDaApi<Issues = Record<string, string[] | undefined>>(error: unknown) {
  if (!axios.isAxiosError<{ message?: unknown; issues?: Issues }>(error)) {
    return { status: undefined, message: undefined, issues: undefined, semConexao: false }
  }

  const data = error.response?.data
  return {
    status: error.response?.status,
    message: typeof data?.message === 'string' ? data.message : undefined,
    issues: data?.issues,
    semConexao: !error.response,
  }
}
