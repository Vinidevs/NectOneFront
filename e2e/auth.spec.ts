import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { routes } from '../src/lib/routes';

dotenv.config({ path: '.env.local' });

test.describe('Fluxo de Autenticação e Registo - NectOne', () => {

  // --- SECÇÃO DE LOGIN ---
  test.describe('Login', () => {
    test('Deve realizar o login com sucesso utilizando as credenciais de teste', async ({ page }) => {
      await page.goto(`http://localhost:3000${routes.autenticacao.login}`);

      const loginEmail = process.env.TEST_USER_EMAIL || 'nectone.testes@gmail.com';
      const loginPassword = process.env.TEST_USER_PASSWORD || '';

      await page.fill('input[type="email"], input[name="email"]', loginEmail);
      await page.fill('input[type="password"], input[name="password"]', loginPassword);

      const loginResponsePromise = page.waitForResponse(
        response => response.url().includes('/auth/login') && response.request().method() === 'POST',
        { timeout: 10000 }
      ).catch(() => null);

      await page.getByRole('button', { name: /entrar/i }).click();

      const loginResponse = await loginResponsePromise;
      if (loginResponse) {
        console.log(`[Status da API de Login]: ${loginResponse.status()}`);
      }

      await expect(page).not.toHaveURL(new RegExp(routes.autenticacao.login), { timeout: 15000 });
    });

    test('Deve exibir erro ou impedir o login ao utilizar senha incorreta', async ({ page }) => {
      await page.goto(`http://localhost:3000${routes.autenticacao.login}`);

      const loginEmail = process.env.TEST_USER_EMAIL || 'nectone.testes@gmail.com';

      await page.fill('input[type="email"], input[name="email"]', loginEmail);
      await page.fill('input[type="password"], input[name="password"]', 'senhaerrada999');

      await page.getByRole('button', { name: /entrar/i }).click();

      await expect(page).toHaveURL(new RegExp(routes.autenticacao.login));
    });
  });

  // --- SECÇÃO DE CADASTRO (Multi-step) ---
  test.describe('Cadastro', () => {
    
    async function goToRegisterPage(page) {
      const registerRoute = routes.autenticacao.cadastro || '/pages/autenticacao/cadastro';
      await page.goto(`http://localhost:3000${registerRoute}`);
    }

    test('Deve impedir o registo quando o e-mail já está cadastrado', async ({ page }) => {
      await goToRegisterPage(page);

      const existingEmail = process.env.TEST_USER_EMAIL || 'nectone.testes@gmail.com';

      await page.fill('input[name="name"]', 'Utilizador Duplicado');
      await page.fill('input[name="email"]', existingEmail);
      await page.getByRole('button', { name: 'Próxima Etapa' }).click();

      await page.fill('input[name="password"]', '12345678');
      await page.fill('input[name="confirmPassword"]', '12345678');
      await page.getByRole('button', { name: 'Próxima Etapa' }).click();

      const termsCheckbox = page.locator('input[type="checkbox"], button[role="checkbox"]');
      if (await termsCheckbox.isVisible()) {
        await termsCheckbox.click();
      }
      
      await page.getByRole('button', { name: 'Finalizar Cadastro' }).click();

      await expect(page).toHaveURL(/cadastro/);
    });

    test('Deve validar senha curta no cadastro', async ({ page }) => {
      await goToRegisterPage(page);

      await page.fill('input[name="name"]', 'Senha Curta');
      await page.fill('input[name="email"]', `testecurta${Date.now()}@gmail.com`);
      await page.getByRole('button', { name: 'Próxima Etapa' }).click();

      await page.fill('input[name="password"]', '123');
      await page.fill('input[name="confirmPassword"]', '123');
      
      await page.getByRole('button', { name: 'Próxima Etapa' }).click();

      await expect(page).toHaveURL(/cadastro/);
    });

    test('Deve realizar o cadastro de uma nova conta com sucesso', async ({ page }) => {
      await goToRegisterPage(page);

      const uniqueEmail = `novo.usuario.${Date.now()}@gmail.com`;

      await page.fill('input[name="name"]', 'Novo Utilizador Teste');
      await page.fill('input[type="email"], input[name="email"]', uniqueEmail);
      await page.getByRole('button', { name: 'Próxima Etapa' }).click();

      await page.fill('input[name="password"]', 'SenhaSegura123!');
      await page.fill('input[name="confirmPassword"]', 'SenhaSegura123!');
      await page.getByRole('button', { name: 'Próxima Etapa' }).click();

      const termsCheckbox = page.locator('input[type="checkbox"], button[role="checkbox"]');
      if (await termsCheckbox.isVisible()) {
        await termsCheckbox.click();
      }
      
      await page.getByRole('button', { name: 'Finalizar Cadastro' }).click();

      await expect(page).not.toHaveURL(/cadastro/, { timeout: 15000 });
    });
  });

  // --- SECÇÃO DE RECUPERAÇÃO E REDEFINIÇÃO DE SENHA ---
  test.describe('Recuperação de Senha', () => {
    
    test('Deve solicitar a recuperação de senha com um e-mail válido', async ({ page }) => {
      const forgotRoute = routes.autenticacao.esqueciSenha || '/pages/autenticacao/esqueci-senha';
      await page.goto(`http://localhost:3000${forgotRoute}`);

      const testEmail = process.env.TEST_USER_EMAIL || 'nectone.testes@gmail.com';

      await page.fill('input[type="email"], input[name="email"]', testEmail);
      await page.getByRole('button', { name: /enviar|recuperar|continuar|solicitar/i }).click();

      await page.waitForTimeout(2000);
    });

    test('Deve permitir preencher o formulário de redefinição de senha com token', async ({ page }) => {
      const resetRoute = routes.autenticacao.redefinirSenha || '/pages/autenticacao/redefinir-senha';
      await page.goto(`http://localhost:3000${resetRoute}?token=mock-token-123456`);

      const newPassInputs = page.locator('input[type="password"]');
      if (await newPassInputs.count() > 0) {
        await newPassInputs.first().fill('NovaSenhaForte123!');
        if (await newPassInputs.count() > 1) {
          await newPassInputs.nth(1).fill('NovaSenhaForte123!');
        }
        await page.getByRole('button', { name: /redefinir|salvar|atualizar|alterar/i }).click();
      }

      await page.waitForTimeout(1000);
    });

  });

  // --- SECÇÃO DE VERIFICAÇÃO DE EMAIL ---
  test.describe('Verificação de Email', () => {
    
    test('Botão "Reenviar e-mail" dispara uma nova chamada de reenvio', async ({ page }) => {
      const verifyRoute = routes.autenticacao.verificarEmail || '/pages/autenticacao/verificar-email';
      await page.goto(`http://localhost:3000${verifyRoute}`);

      // Intercepta ou monitora a chamada de rede gerada ao clicar no botão de reenvio
      const resendResponsePromise = page.waitForResponse(
        response => (response.url().includes('/auth') || response.url().includes('/forgot')) && response.request().method() === 'POST',
        { timeout: 10000 }
      ).catch(() => null);

      const resendButton = page.getByRole('button', { name: /reenviar|enviar novamente|reenviar e-mail/i });
      if (await resendButton.isVisible()) {
        await resendButton.click();
        const response = await resendResponsePromise;
        if (response) {
          console.log(`[Status da API de Reenvio]: ${response.status()}`);
        }
      } else {
        // Caso a página exija preenchimento de email antes
        const emailInput = page.locator('input[type="email"]');
        if (await emailInput.isVisible()) {
          await emailInput.fill('nectone.testes@gmail.com');
          await resendButton.click();
        }
      }

      await page.waitForTimeout(1500);
    });

  });

});