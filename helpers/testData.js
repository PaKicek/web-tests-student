import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const uniqueTitleSuffixLength = 6;
const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export const advertisementPhotoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

const advertisementDescription = 'Тестовое описание объявления';
const advertisementPrice = 20000;
const advertisementQuantity = 30;

export function randomString(length) {
    const bytes = randomBytes(length);
    return Array.from(bytes, (byte) => charset[byte % charset.length]).join('');
}

export function uniqueAdvertisementTitle(prefix) {
    return `${prefix} ${randomString(uniqueTitleSuffixLength)}`;
}

export function makeAdvertisementDraft(overrides = {}) {
    return {
        title: uniqueAdvertisementTitle('Табуретка деревянная'),
        description: advertisementDescription,
        price: advertisementPrice,
        quantity: advertisementQuantity,
        ...overrides,
    };
}

export function pricePattern(price) {
    const groups = String(price).replace(/\B(?=(\d{3})+(?!\d))/g, '|').split('|');
    return new RegExp(`^${groups.join('\\s?')}\\s?₽$`);
}
