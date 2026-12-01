import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { RegisterPage } from '../../pages/registerPage.js';

test.beforeEach(async ({ page }) => {
    const mainPage = new MainPage(page);
    await mainPage.open();
    await mainPage.openLogin();
});

test('Пустая форма', async ({ page }) => {
    // Arrange
    const loginPopup = new LoginPopupPage(page);

    // Act
    await loginPopup.submit();

    // Assert
    await expect(loginPopup.emailError).toHaveText('Email обязателен');
    await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('Вход через API', async ({ authedPage }) => {
    // Arrange
    const mainPage = new MainPage(authedPage);
    const profilePage = new ProfilePage(authedPage);
    const { email } = loadCredentials();

    // Act
    await mainPage.openProfile();

    // Assert
    await expect(profilePage.email).toBeVisible();
    await expect(profilePage.email).toHaveText(email);
});

test('Регистрация', async ({ page }) => {
    // Arrange
    const loginPopup = new LoginPopupPage(page);
    const registerPage = new RegisterPage(page);
    const mainPage = new MainPage(page);
    const profilePage = new ProfilePage(page);
    const newUser = {
        firstName: 'Registration',
        lastName: 'Example User',
        email: `registration-example-user-${Date.now()}@example.com`,
        password: 'QwertyAsdf123',
    };
    await loginPopup.openRegistration();
    await expect(registerPage.form).toBeVisible();

    // Act
    await registerPage.register(newUser);
    await page.waitForURL((url) => url.pathname === '/');

    // Assert
    await mainPage.openProfile();
    await expect(profilePage.email).toBeVisible();
    await expect(profilePage.email).toHaveText(newUser.email);
});
