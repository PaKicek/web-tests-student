import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
    constructor(page) {
        super(page);
        this.loginButtonDesktop = page.locator('[data-marker="login-button-desktop"]');
        this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
        this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
        this.profileMenuItem = page.locator('[data-marker="profile-link"]');
    }

    async openLogin() {
        await this.loginButtonDesktop.click();
    }

    async openProfile() {
        await this.userMenuButton.click();
        await this.profileMenuItem.click();
    }
}
