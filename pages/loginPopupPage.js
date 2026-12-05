import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
    constructor(page) {
        super(page);
        this.root = page.locator('[data-marker="login-modal-content"]');
        this.emailInput = this.root.locator('[data-marker="email-input"]');
        this.passwordInput = this.root.locator('[data-marker="password-input"]');
        this.submitButton = this.root.locator('[data-marker="login-submit-button"]');
        this.emailError = this.root.locator('[data-marker="email-error"]');
        this.passwordError = this.root.locator('[data-marker="password-error"]');
        this.registerLink = this.root.locator('[data-marker="login-modal-register-link"]');
        this.closeButton = this.root.locator('[data-marker="login-modal-close"]');
    }

    async submit() {
        await this.submitButton.click();
    }

    async openRegistration() {
        await this.registerLink.click();
    }

    async close() {
        await this.closeButton.click();
    }
}
