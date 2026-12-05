import { BasePage } from './basePage.js';
import { MyAdCard } from '../components/myAdCard.js';

export class MyAdsPage extends BasePage {
    constructor(page) {
        super(page);
        this.root = page.locator('[data-marker="my-ads-page"]');
        this.heading = page.locator('[data-marker="my-ads-title"]');
        this.grid = page.locator('[data-marker="my-ads-grid"]');
        this.cards = this.grid.locator('[data-marker="my-ad-card"]');
    }

    cardByTitle(title) {
        return new MyAdCard(this.cards.filter({ hasText: title }));
    }
}
