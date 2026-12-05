import { BasePage } from './basePage.js';
import { waitForCreatedAdvertisement } from '../helpers/advertisementsApi.js';

export class CreateAdPage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Новое объявление', exact: true });
        this.form = page.locator('[data-marker="create-ad-form"]');
        this.titleInput = this.form.locator('[data-marker="title-input"]');
        this.descriptionInput = this.form.locator('[data-marker="description-input"]');
        this.priceInput = this.form.locator('[data-marker="price-input"]');
        this.photoGallery = this.form.locator('[data-marker="photo-gallery"]');
        this.photoInput = this.form.locator('[data-marker="photo-input"]');
        this.photoPreview = this.photoGallery.locator('img');
        this.quantityToggle = this.form.locator('[data-marker="quantity-toggle"]');
        this.quantityInput = this.form.locator('[data-marker="quantity-input"]');
        this.cancelButton = this.form.locator('[data-marker="cancel-button"]');
        this.submitButton = this.form.locator('[data-marker="submit-button"]');
        this.titleError = this.form.locator('[data-marker="title-error"]');
        this.descriptionError = this.form.locator('[data-marker="description-error"]');
        this.photoError = this.form.locator('[data-marker="photo-error"]');
        this.priceError = this.form.locator('[data-marker="price-error"]');
        this.quantityError = this.form.locator('[data-marker="quantity-error"]');
    }

    async openCreate() {
        await this.open('/advertisements/create');
        await this.form.waitFor({ state: 'visible' });
    }

    async fillTitle(value) {
        await this.titleInput.fill(value);
    }

    async fillDescription(value) {
        await this.descriptionInput.fill(value);
    }

    async fillPrice(value) {
        await this.priceInput.fill(String(value));
    }

    async toggleQuantity() {
        await this.quantityToggle.click();
    }

    async fillQuantity(value) {
        if (value > 1) {
            await this.toggleQuantity();
            await this.quantityInput.fill(String(value));
        }
    }

    async addPhoto(photoPath) {
        await this.photoInput.setInputFiles(photoPath);
    }

    async fillForm({ title, description, price, quantity }, photoPath) {
        await this.fillTitle(title);
        await this.fillDescription(description);
        await this.fillPrice(price);
        await this.fillQuantity(quantity);
        await this.addPhoto(photoPath);
    }

    async submit() {
        await this.submitButton.click();
    }

    async publish() {
        return waitForCreatedAdvertisement(this.page, () => this.submit());
    }

    async cancel() {
        await this.cancelButton.click();
    }
}
