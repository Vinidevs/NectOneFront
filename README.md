# NectOne — Front

Front-end da plataforma NectOne (organização e descoberta de eventos e comunidades).

Telas implementadas: autenticação, vitrine e detalhe de eventos, inscrições com ingresso em QR Code, gestão do evento com check-in, comunidades, notificações e painel do organizador (ver [Funcionalidades](#funcionalidades)).

## Stack e versões

| Camada | Tecnologia | Versão |
|---|---|---|
| Runtime | Node.js | v24.18.0 |
| Linguagem | TypeScript | ^5.9 |
| Framework | Next.js (App Router) | ^16.3 |
| UI | React | ^19.2 |
| Estilo | Tailwind CSS (`@tailwindcss/postcss`) | ^4.3 |
| Roteamento | next/navigation (nativo do Next.js) | — |
| Cliente HTTP | Axios | ^1.20 |
| Ícones | Lucide React | ^1.45 |
| Lint | oxlint | ^1.81 |
| Formatação | Prettier | ^3.9 |

## Arquitetura

```
src/
  app/
    page.tsx      # rota raiz "/" (fica direto em app/, não dentro de pages/)
    layout.tsx    # layout raiz
    not-found.tsx # 404 global
    pages/        # todas as outras páginas do produto, 1 pasta por página
      <feature>/
        <pagina>/
          page.tsx              # entrada da rota — Suspense + import lazy do conteúdo
          <Pagina>PageContent.tsx  # implementação de verdade da página ("use client")
  api/            # cliente HTTP (axios) com interceptor de token
  components/
    ui/           # componentes de UI reutilizáveis e sem estado de negócio (Button, Input, etc)
    layout/       # estrutura de página (AppLayout, header, etc)
  hooks/          # hooks reutilizáveis
  contexts/       # contexto React (ex: autenticação) quando necessário
  lib/            # utilitários de baixo nível (env, cn, etc)
  types/          # tipos compartilhados do front
  utils/          # funções auxiliares específicas de domínio
```

Componentes de `ui/` são genéricos e reutilizáveis entre páginas; componentes específicos de uma feature devem viver dentro da própria página ou em uma subpasta de `components/` nomeada pela feature conforme o produto crescer.

**Convenção de páginas:** a rota raiz (`/`) é a única que fica direto em `src/app/page.tsx`. Todas as demais páginas do produto ficam em `src/app/pages/<feature>/<pagina>/page.tsx` — isso significa que a URL de cada uma vem com o prefixo `/pages/...` (ex: a tela de login fica em `src/app/pages/autenticacao/login/page.tsx` e responde em `/pages/autenticacao/login`). Dentro de cada pasta de página, o `page.tsx` é só a casca (`Suspense` + `React.lazy` do conteúdo); a implementação de verdade (estado, formulário, chamadas de API) vive num componente `"use client"` separado, ex: `LoginPageContent.tsx`, ao lado do `page.tsx`. Para navegação entre páginas, usar `next/navigation` (`useRouter`, `usePathname`, `redirect`, etc.) e o componente `<Link>` de `next/link` — não usar `react-router-dom`, que não faz mais parte do projeto.

## Como rodar localmente

### Pré-requisitos
- Node.js 24+
- Back rodando (ver `../back/README.md`) para consumir a API

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.example .env
```
Por padrão `NEXT_PUBLIC_API_URL` aponta para `http://localhost:3333` (a API do Back rodando localmente). Variáveis que precisam ficar acessíveis no browser devem começar com `NEXT_PUBLIC_` (convenção do Next.js).

### 3. Rodar em desenvolvimento
```bash
npm run dev
```
Front disponível em `http://localhost:3000`.

### Outros comandos
```bash
npm run build      # gera o build de produção em .next/
npm run start       # serve o build de produção localmente
npm run lint        # roda o oxlint
npm run format       # formata com Prettier
```

### Rodando back e front juntos
1. Suba o back primeiro (`npm run dev` na pasta `back`, porta 3333).
2. Depois rode o front (`npm run dev` aqui, porta 3000).
3. Para entrar com dados prontos, rode o seed do back (`npm run prisma:seed`) e use `criador@nectone.com` (organizador) ou `cliente@nectone.com` (participante), senha `Nect@2026`.

## Docker

O `Dockerfile` gera a imagem de produção a partir do build `standalone` do Next.js (porta 3000, usuário sem root). Como `NEXT_PUBLIC_API_URL` entra no bundle na hora do build, ela é passada como argumento de build, não como variável de ambiente do container:

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:3333 -t nectone-front .
docker run -p 3000:3000 nectone-front
```

Trocar o endereço da API exige gerar a imagem de novo.

Em produção, o front roda junto com back, Postgres, MinIO e Caddy (HTTPS) num Docker Compose. O `docker-compose.yml`, o `Caddyfile` e o `deploy.sh` ficam na pasta `deploy/` da raiz do projeto, fora deste repositório.

## Funcionalidades

- **Eventos**: vitrine pública com busca, categorias, cidade (lista vinda da API) e período (próximos, 7/30 dias, já realizados). Detalhe com inscrição, ingresso, "Adicionar à agenda" (Google Agenda ou `.ics`), compartilhar e avaliações.
- **Inscrições**: "Minhas inscrições" separa próximos e realizados; cada inscrição tem um ingresso com QR Code (`TicketModal`) e, depois do evento, o botão de avaliar.
- **Gestão do evento** (`/pages/meus-eventos/:id`): abas Detalhes, Participantes (busca, presença manual, exportar CSV), Check-in (câmera lendo o QR Code com `BarcodeDetector` nativo ou `jsqr`, ou código digitado) e Avaliações.
- **Painel do organizador** (`/pages/dashboard`): inscritos, visualizações, conversão, presença, avaliação média, inscrições por dia (7/30/90 dias), inscritos por evento e tabela de desempenho.
- **Notificações**: sino com contagem de não lidas (atualiza a cada minuto com a aba visível) e página `/pages/notificacoes`.
- **Comunidades**: listagem, detalhe, seguir e gestão pelo organizador.

Páginas protegidas mandam para o login com `?next=` e voltam para onde a pessoa estava depois de entrar.

> A câmera do check-in só abre em contexto seguro: `localhost` em desenvolvimento ou HTTPS em produção.

## CI

`.github/workflows/ci.yml` roda lint, checagem de tipos e build a cada push em `main`/`dev` e em PRs.
