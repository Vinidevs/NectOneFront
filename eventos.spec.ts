import { test, expect, type Page } from '@playwright/test';

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';
const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333').replace(/\/$/, '');
const idEventoBase = 'evento-base-e2e';
const idEventoCriado = 'evento-criado-e2e';
const tituloEventoBase = 'Evento base para gestão E2E';
const tituloEventoCriado = 'Workshop de Automação Playwright';
const tituloEventoEditado = 'Workshop Playwright - Edição Atualizada';

interface MockEvent {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  dataHora: string;
  local: string;
  endereco: string | null;
  capacidade: number | null;
  imagemCapa: string | null;
  gratuito: boolean;
  preco: number | null;
  tags: string[];
  status: 'published' | 'draft';
  contadorVisualizacoes: number;
  organizadorId: string;
  organizador: { id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
  inscritos: number;
  vagasRestantes: number | null;
  isRegistered: boolean;
}

interface EventPayload {
  titulo: string;
  descricao: string;
  categoria: string;
  dataHora: string;
  local: string;
  endereco?: string;
  capacidade?: number;
  imagemCapa?: string;
  gratuito?: boolean;
  preco?: number;
  tags?: string[];
  status?: 'published' | 'draft';
}

const organizador = {
  id: 'organizador-e2e',
  name: 'Organizador E2E',
  email: 'organizador@example.com',
  role: 'organizador',
  createdAt: '2026-10-01T10:00:00.000Z',
  updatedAt: '2026-10-01T10:00:00.000Z',
};

function criarEventoBase(): MockEvent {
  return {
    id: idEventoBase,
    titulo: tituloEventoBase,
    descricao: 'Evento publicado usado para abrir a tela de detalhes.',
    categoria: 'Tecnologia',
    dataHora: '2026-11-15T19:00:00.000Z',
    local: 'Sobral, CE',
    endereco: 'Rua dos Testes, 100',
    capacidade: 80,
    imagemCapa: null,
    gratuito: true,
    preco: null,
    tags: ['e2e'],
    status: 'published',
    contadorVisualizacoes: 0,
    organizadorId: 'outro-organizador',
    organizador: { id: 'outro-organizador', name: 'Outro Organizador', email: 'outro@example.com' },
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
    inscritos: 12,
    vagasRestantes: 68,
    isRegistered: false,
  };
}

function dadosEvento(evento: MockEvent) {
  const { inscritos, vagasRestantes, isRegistered, ...data } = evento;
  return data;
}

async function configurarApi(page: Page) {
  const eventos = new Map<string, MockEvent>([[idEventoBase, criarEventoBase()]]);
  const chamadas: Array<{ method: string; path: string }> = [];
  let payloadCriacao: EventPayload | null = null;

  await page.addInitScript(() => {
    localStorage.setItem('nectone:token', 'mock-jwt-token');
  });

  await page.route('https://example.test/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" />',
    }),
  );

  await page.route(`${apiUrl}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    const path = url.pathname;
    chamadas.push({ method, path });

    if (path === '/auth/me' && method === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(organizador) });
      return;
    }

    if (path === '/events' && method === 'GET') {
      const lista = Array.from(eventos.values())
        .filter((evento) => evento.status === 'published')
        .map(dadosEvento);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: lista, page: 1, pageSize: 9, total: lista.length, totalPages: 1 }),
      });
      return;
    }

    if (path === '/events/mine' && method === 'GET') {
      const lista = Array.from(eventos.values())
        .filter((evento) => evento.organizadorId === organizador.id)
        .map(dadosEvento);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: lista, page: 1, pageSize: 50, total: lista.length, totalPages: 1 }),
      });
      return;
    }

    if (path === '/events' && method === 'POST') {
      payloadCriacao = request.postDataJSON() as EventPayload;
      const dataHoraAtual = '2026-10-28T10:00:00.000Z';
      const payload = payloadCriacao;
      const capacidade = payload.capacidade ?? null;
      const criado: MockEvent = {
        id: idEventoCriado,
        titulo: payload.titulo,
        descricao: payload.descricao,
        categoria: payload.categoria,
        dataHora: payload.dataHora,
        local: payload.local,
        endereco: payload.endereco ?? null,
        capacidade,
        imagemCapa: payload.imagemCapa ?? null,
        gratuito: payload.gratuito ?? false,
        preco: payload.preco ?? null,
        tags: payload.tags ?? [],
        status: payload.status ?? 'published',
        contadorVisualizacoes: 0,
        organizadorId: organizador.id,
        organizador: { id: organizador.id, name: organizador.name, email: organizador.email },
        createdAt: dataHoraAtual,
        updatedAt: dataHoraAtual,
        inscritos: 0,
        vagasRestantes: capacidade,
        isRegistered: false,
      };
      eventos.set(criado.id, criado);
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(dadosEvento(criado)) });
      return;
    }

    const idEvento = path.match(/^\/events\/([^/]+)$/)?.[1];
    if (idEvento && method === 'GET') {
      const evento = eventos.get(idEvento);
      await route.fulfill({
        status: evento ? 200 : 404,
        contentType: 'application/json',
        body: JSON.stringify(evento ?? { message: 'Evento não encontrado' }),
      });
      return;
    }

    if (idEvento && method === 'PUT') {
      const evento = eventos.get(idEvento);
      if (!evento) {
        await route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ message: 'Evento não encontrado' }) });
        return;
      }

      const payload = request.postDataJSON() as Partial<EventPayload>;
      const atualizado = { ...evento, ...payload, updatedAt: '2026-10-28T10:30:00.000Z' };
      eventos.set(idEvento, atualizado);
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(dadosEvento(atualizado)) });
      return;
    }

    if (idEvento && method === 'DELETE') {
      eventos.delete(idEvento);
      await route.fulfill({ status: 204 });
      return;
    }

    await route.continue();
  });

  return { chamadas, getPayloadCriacao: () => payloadCriacao };
}

async function testarFluxoCompleto(page: Page) {
  const api = await configurarApi(page);

  await page.goto(`${baseUrl}/pages/eventos`);
  const cardEventoBase = page.getByRole('link', { name: new RegExp(tituloEventoBase) });
  await expect(cardEventoBase).toBeVisible();
  await cardEventoBase.click();
  await expect(page).toHaveURL(new RegExp(`/pages/eventos/${idEventoBase}$`));
  await expect(page.getByRole('heading', { name: tituloEventoBase })).toBeVisible();

  await page.getByRole('link', { name: 'Meus eventos', exact: true }).click();
  await page.getByRole('link', { name: 'Criar novo evento' }).click();
  await expect(page).toHaveURL(`${baseUrl}/pages/eventos/criar`);

  await page.getByRole('textbox', { name: 'Imagem de capa' }).fill('https://example.test/workshop.jpg');
  await page.getByLabel('Título do evento').fill(tituloEventoCriado);
  await page.getByLabel('Categoria').selectOption('Tecnologia');
  await page.getByLabel('Cidade / UF').fill('Sobral, CE');
  await page.getByLabel('Data').fill('2026-12-10');
  await page.getByLabel('Horário').fill('19:30');
  await page.getByLabel('Endereço completo').fill('Rua Playwright, 42');
  await page.getByLabel('Descrição').fill('Encontro para praticar automação de testes com Playwright.');
  await page.getByLabel('Tags').fill('automação, playwright, qa');
  await page.getByLabel('Evento gratuito').uncheck();
  await page.getByLabel('Preço (R$)').fill('49.90');
  await page.getByLabel('Capacidade').fill('120');
  await page.getByLabel('Publicar agora').check();
  await page.getByRole('button', { name: 'Criar evento', exact: true }).click();

  await expect(page).toHaveURL(new RegExp(`/pages/meus-eventos/${idEventoCriado}$`));
  await expect(page.getByRole('heading', { name: tituloEventoCriado })).toBeVisible();
  expect(api.getPayloadCriacao()).toEqual({
    titulo: tituloEventoCriado,
    descricao: 'Encontro para praticar automação de testes com Playwright.',
    categoria: 'Tecnologia',
    dataHora: '2026-12-10T19:30:00.000Z',
    local: 'Sobral, CE',
    endereco: 'Rua Playwright, 42',
    capacidade: 120,
    imagemCapa: 'https://example.test/workshop.jpg',
    gratuito: false,
    preco: 49.9,
    tags: ['automação', 'playwright', 'qa'],
    status: 'published',
  });

  await page.getByRole('button', { name: 'Editar', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/pages/meus-eventos/${idEventoCriado}\\?editar=1$`));
  await page.getByLabel('Título do evento').fill(tituloEventoEditado);
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByRole('heading', { name: tituloEventoEditado })).toBeVisible();
  expect(api.chamadas).toContainEqual({ method: 'PUT', path: `/events/${idEventoCriado}` });

  await page.getByRole('button', { name: 'Excluir', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Sim, excluir' }).click();
  await expect(page).toHaveURL(`${baseUrl}/pages/meus-eventos`);
  await expect(page.getByText('Ainda não criou nenhum evento', { exact: true })).toBeVisible();
  await expect(page.getByText(tituloEventoEditado, { exact: true })).toHaveCount(0);
  expect(api.chamadas).toContainEqual({ method: 'DELETE', path: `/events/${idEventoCriado}` });
  expect(api.chamadas).toContainEqual({ method: 'GET', path: '/events' });
  expect(api.chamadas).toContainEqual({ method: 'GET', path: `/events/${idEventoBase}` });
  expect(api.chamadas).toContainEqual({ method: 'POST', path: '/events' });
}

test.describe('Fluxo de Gestão de Eventos - Desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 }, timezoneId: 'UTC' });

  test('deve listar, abrir detalhes, criar, editar e excluir um evento', async ({ page }) => {
    await testarFluxoCompleto(page);
  });
});

test.describe('Fluxo de Gestão de Eventos - Mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, timezoneId: 'UTC' });

  test('deve listar, abrir detalhes, criar, editar e excluir um evento', async ({ page }) => {
    await testarFluxoCompleto(page);
  });
});