import { BasePage } from './basePage.js';

export class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
        this.header = page.locator('[data-marker="login-header"]');
        this.form = page.locator('form[data-marker="login-form"]');
        this.emailInput = this.form.locator('[data-marker="email-input"]');
        this.passwordInput = this.form.locator('[data-marker="password-input"]');
        this.submitButton = this.form.locator('[data-marker="login-submit-button"]');
        this.registerLink = this.form.locator('[data-marker="register-link"]');
        this.emailError = this.form.locator('[data-marker="email-error"]');
        this.passwordError = this.form.locator('[data-marker="password-error"]');
    }

    async submit() {
        await this.submitButton.click();
    }
}
