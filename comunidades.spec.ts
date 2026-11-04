import { expect, test, type Page } from '@playwright/test';

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';
const listaUrl = new URL('/pages/comunidades', baseUrl).toString();
const criarUrl = new URL('/pages/comunidades/criar', baseUrl).toString();
const detalheUrl = new URL('/pages/comunidades/comm-123', baseUrl).toString();

const comunidade = {
  id: 'comm-123',
  nome: 'Comunidade de Tecnologia',
  descricao: 'Comunidade voltada a testes E2E',
  imagem: null,
  organizadorId: 'user-organizer-1',
  organizador: {
    id: 'user-organizer-1',
    name: 'Organizador Teste',
    email: 'organizador@example.com',
  },
  seguidores: 10,
  createdAt: '2026-10-01T10:00:00.000Z',
  updatedAt: '2026-10-01T10:00:00.000Z',
};

interface ApiCalls {
  listCommunities: number;
  listMyCommunities: number;
  getCommunity: number;
  createCommunity: number;
  follow: number;
  unfollow: number;
}

function paginated<T>(data: T[]) {
  return {
    data,
    page: 1,
    pageSize: 12,
    total: data.length,
    totalPages: data.length ? 1 : 0,
  };
}

function apiPath(url: string) {
  const match = new URL(url).pathname.match(/\/(auth\/me|communities(?:\/.*)?)\/?$/);
  return match ? `/${match[1]}` : null;
}

async function setupMocks(page: Page, role: 'organizador' | 'participante') {
  const calls: ApiCalls = {
    listCommunities: 0,
    listMyCommunities: 0,
    getCommunity: 0,
    createCommunity: 0,
    follow: 0,
    unfollow: 0,
  };
  let communityCreated = false;
  let isFollowing = false;

  await page.addInitScript(() => {
    localStorage.setItem('nectone:token', 'mock-jwt-token');
  });

  await page.route((url) => apiPath(url.toString()) !== null, async (route) => {
    const request = route.request();
    const path = apiPath(request.url());
    const method = request.method();

    if (path === '/auth/me' && method === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: role === 'organizador' ? comunidade.organizadorId : 'user-participant-1',
          name: role === 'organizador' ? 'Organizador Teste' : 'Participante Teste',
          email: `${role}@example.com`,
          role,
        }),
      });
      return;
    }

    if (path === '/communities' && method === 'GET') {
      calls.listCommunities += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(paginated([comunidade])),
      });
      return;
    }

    if (path === '/communities/mine' && method === 'GET') {
      calls.listMyCommunities += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(paginated(role === 'organizador' && communityCreated ? [comunidade] : [])),
      });
      return;
    }

    if (path === '/communities' && method === 'POST') {
      calls.createCommunity += 1;
      communityCreated = true;
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ ...comunidade, isFollowing }),
      });
      return;
    }

    if (path === '/communities/comm-123' && method === 'GET') {
      calls.getCommunity += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ...comunidade, isFollowing, eventos: [] }),
      });
      return;
    }

    if (path === '/communities/comm-123/follow' && method === 'POST') {
      calls.follow += 1;
      isFollowing = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ isFollowing }),
      });
      return;
    }

    if (path === '/communities/comm-123/follow' && method === 'DELETE') {
      calls.unfollow += 1;
      isFollowing = false;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ isFollowing }),
      });
      return;
    }

    await route.continue();
  });

  return calls;
}

async function openCommunityListing(page: Page) {
  const responsePromise = page.waitForResponse(
    (response) =>
      apiPath(response.url()) === '/communities' && response.request().method() === 'GET',
    { timeout: 5000 },
  );

  await page.goto(listaUrl);

  const response = await responsePromise;
  expect(response.status()).toBe(200);
  const body: unknown = await response.json();
  expect(body).toMatchObject({
    data: [expect.objectContaining({ id: comunidade.id, nome: comunidade.nome })],
    page: 1,
  });
  await expect(page.getByRole('link', { name: new RegExp(comunidade.nome, 'i') })).toBeVisible({
    timeout: 5000,
  });
}

async function followAndUnfollow(page: Page, calls: ApiCalls) {
  const followButton = page.getByRole('button', { name: /^seguir(?: comunidade)?$/i });
  await expect(followButton).toBeVisible();
  await followButton.click();

  const unfollowButton = page.getByRole('button', {
    name: /^(?:deixar de seguir(?: comunidade)?|seguindo)$/i,
  });
  await expect(unfollowButton).toBeVisible();
  await expect.poll(() => calls.follow).toBe(1);

  await unfollowButton.click();
  await expect(followButton).toBeVisible();
  await expect.poll(() => calls.unfollow).toBe(1);
}

async function openCreationForm(page: Page) {
  const createAction = page
    .getByRole('link', { name: /criar comunidade/i })
    .or(page.getByRole('button', { name: /criar comunidade/i }))
    .first();
  await expect(createAction).toBeVisible();
  await createAction.click();
  await expect(page).toHaveURL(criarUrl);
}

async function createCommunity(page: Page, calls: ApiCalls) {
  await openCreationForm(page);

  await page.getByLabel(/nome da comunidade/i).fill(comunidade.nome);
  await page.getByLabel(/descrição/i).fill(comunidade.descricao);

  const createButton = page.getByRole('button', { name: /criar comunidade|criar|salvar/i });
  await expect(createButton).toBeVisible();
  await Promise.all([
    page.waitForResponse((response) => {
      return (
        apiPath(response.url()) === '/communities' &&
        response.request().method() === 'POST'
      );
    }),
    createButton.click(),
  ]);
  await expect.poll(() => calls.createCommunity).toBe(1);
}

async function openCommunityDetails(page: Page) {
  await page.goto(detalheUrl);
  await expect(page.getByText(comunidade.nome, { exact: true }).first()).toBeVisible();
}

async function verifyParticipantPermissions(page: Page, calls: ApiCalls) {
  await expect(page.getByRole('button', { name: /criar comunidade/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /criar comunidade/i })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /editar comunidade/i })).toHaveCount(0);

  const communityLink = page.getByRole('link', { name: new RegExp(comunidade.nome, 'i') });
  await expect(communityLink).toBeVisible();
  await communityLink.click();
  await expect(page).toHaveURL(detalheUrl);
  await expect(page.getByText(comunidade.nome, { exact: true }).first()).toBeVisible();

  await expect(page.getByRole('button', { name: /criar comunidade|editar comunidade/i })).toHaveCount(0);
  await followAndUnfollow(page, calls);
  expect(calls.createCommunity).toBe(0);
}

test.describe('Comunidades - Desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('organizador acessa a listagem, cria e gerencia uma comunidade', async ({ page }) => {
    const calls = await setupMocks(page, 'organizador');

    await openCommunityListing(page);
    expect(calls.listCommunities).toBeGreaterThan(0);

    await createCommunity(page, calls);
    await openCommunityDetails(page);
    await expect.poll(() => calls.getCommunity).toBeGreaterThan(0);
    await expect(page.getByRole('link', { name: /gerenciar comunidade/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^seguir$/i })).toHaveCount(0);
  });

  test('participante visualiza a comunidade pública e pode seguir e deixar de seguir', async ({ page }) => {
    const calls = await setupMocks(page, 'participante');

    await openCommunityListing(page);
    await verifyParticipantPermissions(page, calls);
  });
});

test.describe('Comunidades - Mobile', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('organizador cria e gerencia uma comunidade em tela mobile', async ({ page }) => {
    const calls = await setupMocks(page, 'organizador');

    await openCommunityListing(page);

    await createCommunity(page, calls);
    await openCommunityDetails(page);
    await expect.poll(() => calls.getCommunity).toBeGreaterThan(0);
    await expect(page.getByRole('link', { name: /gerenciar comunidade/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^seguir$/i })).toHaveCount(0);
  });

  test('participante pode seguir sem permissões de criação em tela mobile', async ({ page }) => {
    const calls = await setupMocks(page, 'participante');

    await openCommunityListing(page);
    await verifyParticipantPermissions(page, calls);
  });
});
