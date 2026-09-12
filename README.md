# NectOne — Front

Front-end da plataforma NectOne (organização e descoberta de eventos e comunidades).

> Este repositório contém apenas a **configuração inicial** do projeto (build, roteamento, estilo, cliente HTTP e padrão de componentização). As telas do produto (Autenticação, Eventos, Inscrições, Comunidades, Dashboard) ainda serão implementadas nos próximos sprints.

## Stack e versões

| Camada | Tecnologia | Versão |
|---|---|---|
| Runtime | Node.js | v24.18.0 |
| Linguagem | TypeScript | ^5.9 |
| Build tool | Vite | ^8.3 |
| UI | React | ^19.2 |
| Estilo | Tailwind CSS (plugin do Vite) | ^4.3 |
| Roteamento | React Router | ^7.18 |
| Cliente HTTP | Axios | ^1.20 |
| Ícones | Lucide React | ^1.45 |
| Lint | oxlint | ^1.81 |
| Formatação | Prettier | ^3.9 |

## Arquitetura

```
src/
  api/            # cliente HTTP (axios) com interceptor de token
  components/
    ui/           # componentes de UI reutilizáveis e sem estado de negócio (Button, Input, etc)
    layout/       # estrutura de página (AppLayout, header, etc)
  pages/          # uma página por rota
  routes/         # definição das rotas (React Router), com fallback 404
  hooks/          # hooks reutilizáveis
  contexts/       # contexto React (ex: autenticação) quando necessário
  lib/            # utilitários de baixo nível (env, cn, etc)
  types/          # tipos compartilhados do front
  utils/          # funções auxiliares específicas de domínio
```

Componentes de `ui/` são genéricos e reutilizáveis entre páginas; componentes específicos de uma feature devem viver dentro da própria página ou em uma subpasta de `components/` nomeada pela feature conforme o produto crescer.

## Como rodar localmente

### Pré-requisitos
- Node.js 24+
- Back rodando (ver `../Back/README.md`) para consumir a API

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.example .env
```
Por padrão `VITE_API_URL` aponta para `http://localhost:3333` (a API do Back rodando localmente).

### 3. Rodar em desenvolvimento
```bash
npm run dev
```
Front disponível em `http://localhost:5173`.

### Outros comandos
```bash
npm run build      # gera o build de produção em dist/
npm run preview    # serve o build de produção localmente
npm run lint        # roda o oxlint
npm run format       # formata com Prettier
```
