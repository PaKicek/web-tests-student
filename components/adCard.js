export class AdCard {
    constructor(root) {
        this.root = root;
        this.title = root.locator('[data-marker="ad-card-title"]');
        this.description = root.locator('[data-marker="ad-card-description"]');
        this.price = root.locator('[data-marker="ad-card-price"]');
        this.date = root.locator('[data-marker="ad-card-date"]');
        this.favoriteButton = root.locator('[data-marker="favorite-button"]');
        this.link = root.locator('a[href^="/advertisements/"]').first();
    }

    async uuid() {
        const href = await this.link.getAttribute('href');
        return href.split('/').pop();
    }

    async open() {
        await this.link.click();
    }

    async toggleFavorite() {
        await this.favoriteButton.click();
    }
    
    async isFavoriteSelected() {
        return (await this.favoriteButton.getAttribute('aria-pressed')) === 'true';
    }
}
