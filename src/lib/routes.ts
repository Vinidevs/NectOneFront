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
    detalhe: (id: string) => `/pages/eventos/${id}`,
    editar: (id: string) => `/pages/eventos/${id}/editar`,
    participantes: (id: string) => `/pages/eventos/${id}/participantes`,
  },
  meusEventos: '/pages/meus-eventos',
  minhasInscricoes: '/pages/minhas-inscricoes',
} as const
