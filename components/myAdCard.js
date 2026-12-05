export class MyAdCard {
    constructor(root) {
        this.root = root;
        this.title = root.locator('[data-marker="my-ad-card-title"]');
        this.description = root.locator('[data-marker="my-ad-card-description"]');
        this.price = root.locator('[data-marker="my-ad-card-price"]');
        this.date = root.locator('[data-marker="my-ad-card-date"]');
        this.menu = root.locator('[data-marker="ad-menu"]');
    }
}
