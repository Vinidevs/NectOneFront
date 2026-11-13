/**
 * Fonte única das rotas internas do app.
 *
 * Toda página vive sob `src/app/pages/`, então toda URL começa com `/pages`.
 * Usar estes helpers em vez de escrever o caminho na mão: se a estrutura de
 * pastas mudar de novo, só este arquivo precisa acompanhar — e um link que
 * aponta para rota inexistente vira erro de tipo, não tela em branco.
 */
export const routes = {
  autenticacao: {
    login: '/pages/autenticacao/login',
    /** Login que, depois de entrar, volta para `destino` (ex: a página do evento). */
    loginCom: (destino: string) => `/pages/autenticacao/login?next=${encodeURIComponent(destino)}`,
    cadastro: '/pages/autenticacao/cadastro',
    esqueciSenha: '/pages/autenticacao/esqueci-senha',
    redefinirSenha: '/pages/autenticacao/redefinir-senha',
    verificarEmail: '/pages/autenticacao/verificar-email',
    verificarEmailCom: (email: string) =>
      `/pages/autenticacao/verificar-email?email=${encodeURIComponent(email)}`,
  },
  eventos: {
    lista: '/pages/eventos',
    criar: '/pages/eventos/criar',
    /** Criar evento já vinculado a uma comunidade (vem da gestão da comunidade). */
    criarNaComunidade: (comunidadeId: string) =>
      `/pages/eventos/criar?comunidade=${encodeURIComponent(comunidadeId)}`,
    detalhe: (id: string) => `/pages/eventos/${id}`,
  },
  comunidades: {
    lista: '/pages/comunidades',
    /** Aba "Seguindo" da listagem (comunidades que o usuário logado segue). */
    seguindo: '/pages/comunidades?aba=seguindo',
    criar: '/pages/comunidades/criar',
    detalhe: (id: string) => `/pages/comunidades/${id}`,
  },
  meusEventos: '/pages/meus-eventos',
  /** Painel com as métricas do organizador. */
  dashboard: '/pages/dashboard',
  notificacoes: '/pages/notificacoes',
  /** Página de gestão do organizador: dados do evento, edição, participantes e check-in. */
  gestaoEvento: (
    id: string,
    opcoes: { aba?: 'participantes' | 'checkin' | 'avaliacoes'; editar?: boolean } = {},
  ) => {
    const query = new URLSearchParams()
    if (opcoes.aba) query.set('aba', opcoes.aba)
    if (opcoes.editar) query.set('editar', '1')
    const qs = query.toString()
    return `/pages/meus-eventos/${id}${qs ? `?${qs}` : ''}`
  },
  minhasInscricoes: '/pages/minhas-inscricoes',
  minhasComunidades: '/pages/minhas-comunidades',
  /** Gestão da comunidade pelo dono: dados, edição, eventos e seguidores. */
  gestaoComunidade: (
    id: string,
    opcoes: { aba?: 'eventos' | 'seguidores'; editar?: boolean } = {},
  ) => {
    const query = new URLSearchParams()
    if (opcoes.aba) query.set('aba', opcoes.aba)
    if (opcoes.editar) query.set('editar', '1')
    const qs = query.toString()
    return `/pages/minhas-comunidades/${id}${qs ? `?${qs}` : ''}`
  },
} as const

/**
 * Destino seguro para depois do login: só caminhos internos do app, nunca uma
 * URL de fora (evita usar o ?next= como redirecionamento aberto).
 */
export function destinoInterno(valor: string | null | undefined): string | null {
  if (!valor || !valor.startsWith('/pages/') || valor.startsWith('//')) return null
  if (valor.startsWith(routes.autenticacao.login)) return null
  return valor
}
