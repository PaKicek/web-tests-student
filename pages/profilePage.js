import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Профиль и настройки', exact: true });
        this.name = page.locator('h2');
        this.email = page.locator('span:text-is("Email:") + span');
        this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
    }

    async openMyAds() {
        await this.myAdsLink.click();
    }
}
