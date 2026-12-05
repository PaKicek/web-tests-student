import { BasePage } from './basePage.js';
import { AdCard } from '../components/adCard.js';

export class CatalogPage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Объявления', exact: true });
        this.searchInput = page.locator('[data-marker="search-input"]');
        this.cards = page.locator('[data-marker="advertisement-card"]');
    }

    async openCatalog() {
        await this.open('/');
    }

    async search(text) {
        await this.openCatalog();
        await this.searchInput.fill(text);
        await this.searchInput.press('Enter');
    }

    cardByTitle(title) {
        return new AdCard(this.cards.filter({ hasText: title }));
    }
}
