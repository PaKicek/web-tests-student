import { BasePage } from './basePage.js';
import { AdCard } from '../components/adCard.js';

export class FavoritesPage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.locator('[data-marker="favorites-title"]');
        this.toolbar = page.locator('[data-marker="favorites-toolbar"]');
        this.searchInput = page.locator('[data-marker="favorites-search"]');
        this.grid = page.locator('[data-marker="favorites-grid"]');
        this.cards = this.grid.locator('[data-marker="advertisement-card"]');
        this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
    }

    async openFavorites() {
        await this.open('/favorites');
    }

    async reload() {
        await this.page.reload();
    }

    async searchInFavorites(text) {
        await this.searchInput.fill(text);
    }

    async clearSearch() {
        await this.searchInput.fill('');
    }

    cardByTitle(title) {
        return new AdCard(this.cards.filter({ hasText: title }));
    }
}
