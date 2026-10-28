import { test, expect, type Page } from '@playwright/test';

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333').replace(/\/$/, '');
const appUrl = 'http://localhost:3000';

const evento = {
  id: 'evento-teste-1',
  titulo: 'Workshop de Testes E2E',
  descricao: 'Evento simulado para testes automatizados',
  categoria: 'Tecnologia',
  dataHora: '2026-11-01T10:00:00.000Z',
  local: 'Sobral - CE',
  endereco: null,
  capacidade: 10,
  imagemCapa: null,
  gratuito: true,
  preco: null,
  tags: ['testes', 'playwright'],
  status: 'published',
  contadorVisualizacoes: 0,
  organizadorId: 'org-1',
  organizador: { id: 'org-1', name: 'Organizador Teste', email: 'organizador@example.com' },
  createdAt: '2026-10-01T10:00:00.000Z',
  updatedAt: '2026-10-01T10:00:00.000Z',
};

const usuario = {
  id: 'user-1',
  name: 'Gloria Furtado',
  email: 'gloria@example.com',
  role: 'participante',
  createdAt: '2026-10-01T10:00:00.000Z',
  updatedAt: '2026-10-01T10:00:00.000Z',
};

async function configurarMocks(
  page: Page,
  options: { inscrito?: boolean; vagasRestantes?: number } = {},
) {
  let inscrito = options.inscrito ?? false;
  const vagasRestantes = options.vagasRestantes ?? 10;
  const chamadas = { consultasInscricoes: [] as Record<string, string>[], cancelamentos: 0 };

  await page.addInitScript(() => {
    localStorage.setItem('nectone:token', 'mock-jwt-token');
  });

  await page.route(`${apiUrl}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();

    if (url.pathname === '/auth/me' && method === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(usuario) });
      return;
    }

    if (url.pathname === '/events/evento-teste-1' && method === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ...evento,
          inscritos: inscrito ? 1 : 0,
          vagasRestantes: Math.max(vagasRestantes - (inscrito ? 1 : 0), 0),
          isRegistered: inscrito,
        }),
      });
      return;
    }

    if (url.pathname === '/events/evento-teste-1/register' && method === 'POST') {
      inscrito = true;
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'inscricao-1',
          eventoId: evento.id,
          usuarioId: usuario.id,
          status: 'CONFIRMADA',
          createdAt: '2026-10-27T10:00:00.000Z',
        }),
      });
      return;
    }

    if (url.pathname === '/events/evento-teste-1/register' && method === 'DELETE') {
      chamadas.cancelamentos += 1;
      inscrito = false;
      await route.fulfill({ status: 204 });
      return;
    }

    if (url.pathname === '/users/me/registrations' && method === 'GET') {
      const params = Object.fromEntries(url.searchParams.entries());
      chamadas.consultasInscricoes.push(params);

      const paramsValidos =
        Object.keys(params).length === 4 &&
        params.page === '1' &&
        params.pageSize === '12' &&
        params.status === 'confirmada' &&
        ['futuros', 'passados'].includes(params.periodo);

      if (!paramsValidos) {
        await route.fulfill({ status: 400, body: 'Parâmetros de inscrição inesperados' });
        return;
      }

      const registros = inscrito && params.periodo === 'futuros'
        ? [{
            id: 'inscricao-1',
            status: 'CONFIRMADA',
            createdAt: '2026-10-27T10:00:00.000Z',
            evento,
          }]
        : [];

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: registros,
          page: 1,
          pageSize: 12,
          total: registros.length,
          totalPages: registros.length ? 1 : 0,
        }),
      });
      return;
    }

    await route.continue();
  });

  return chamadas;
}

function validarConsultasDeInscricoes(consultas: Record<string, string>[]) {
  expect(consultas.length).toBeGreaterThanOrEqual(2);
  expect(consultas).toContainEqual({ periodo: 'futuros', page: '1', pageSize: '12', status: 'confirmada' });
  expect(consultas).toContainEqual({ periodo: 'passados', page: '1', pageSize: '12', status: 'confirmada' });
}

test.describe('Fluxo E2E: Inscrição e Validação em Minhas Inscrições', () => {
  test('Deve carregar a página de detalhes, inscrever-se e verificar em Minhas Inscrições', async ({ page }) => {
    const chamadas = await configurarMocks(page);

    await page.goto(appUrl);
    await page.goto(`${appUrl}/pages/eventos/${evento.id}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveText(evento.titulo, { timeout: 10000 });

    const botaoInscrever = page.locator('button, a').filter({ hasText: /Inscrever|Garantir|Participar/i }).first();
    await expect(botaoInscrever).toBeVisible();
    await botaoInscrever.click();

    await page.goto(`${appUrl}/pages/minhas-inscricoes`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(evento.titulo)).toBeVisible({ timeout: 15000 });

    validarConsultasDeInscricoes(chamadas.consultasInscricoes);
  });

  test('Deve cancelar a inscrição e remover o evento de Minhas Inscrições', async ({ page }) => {
    const chamadas = await configurarMocks(page, { inscrito: true });

    await page.goto(`${appUrl}/pages/minhas-inscricoes`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: new RegExp(evento.titulo) }).click();

    await expect(page.getByText('Você está inscrito')).toBeVisible();
    await page.getByRole('button', { name: 'Cancelar inscrição' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Sim, cancelar' }).click();

    await expect(page.getByRole('button', { name: /Inscrever-se/ })).toBeVisible();
    expect(chamadas.cancelamentos).toBe(1);

    await page.goto(`${appUrl}/pages/minhas-inscricoes`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Você ainda não se inscreveu em nenhum evento' })).toBeVisible();
    await expect(page.getByRole('link', { name: new RegExp(evento.titulo) })).toHaveCount(0);
    validarConsultasDeInscricoes(chamadas.consultasInscricoes);
  });

  test('Deve indicar que o usuário já está inscrito no evento', async ({ page }) => {
    await configurarMocks(page, { inscrito: true });

    await page.goto(`${appUrl}/pages/eventos/${evento.id}`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByText('Você está inscrito')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancelar inscrição' })).toBeEnabled();
    await expect(page.getByRole('button', { name: /Inscrever-se/ })).toHaveCount(0);
  });

  test('Deve desabilitar a inscrição quando o evento está esgotado', async ({ page }) => {
    await configurarMocks(page, { vagasRestantes: 0 });

    await page.goto(`${appUrl}/pages/eventos/${evento.id}`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('button', { name: 'Vagas esgotadas' })).toBeDisabled();
    await expect(page.getByRole('button', { name: /Inscrever-se/ })).toHaveCount(0);
  });
});