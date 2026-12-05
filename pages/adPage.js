import { BasePage } from './basePage.js';

export class AdPage extends BasePage {
    constructor(page) {
        super(page);
        this.root = page.locator('[data-marker="ad-detail-page"]');
        this.title = page.locator('[data-marker="ad-title"]');
        this.price = page.locator('[data-marker="ad-price"]');
        this.date = page.locator('[data-marker="ad-date"]');
        this.description = page.locator('[data-marker="ad-description"]');
        this.quantity = page.locator('[data-marker="ad-quantity"]');
        this.favoriteButton = page.locator('[data-marker="favorite-button"]');
    }

    photo(title, number = 1) {
        return this.page.getByAltText(`${title} - фото ${number}`, { exact: true });
    }

    uuidFromUrl() {
        return new URL(this.page.url()).pathname.split('/').pop();
    }
}
