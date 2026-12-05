import { readFileSync } from 'node:fs';

const rateLimitDelay = 1000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function createAdvertisement(request, token, draft, photoPath) {
    await sleep(rateLimitDelay);
    const response = await request.post('/api/v1/advertisement', {
        headers: { Authorization: `Bearer ${token}` },
        multipart: {
            title: draft.title,
            description: draft.description,
            price: String(draft.price),
            quantity: String(draft.quantity),
            photos: {
                name: 'test-photo.png',
                mimeType: 'image/png',
                buffer: readFileSync(photoPath),
            },
        },
    });
    if (!response.ok()) {
        throw new Error(`Не удалось создать объявление: ${response.status()}`);
    }
    return response.json();
}

export function createAdvertisementRequestPattern(request) {
    return request.method() === 'POST' && request.url().endsWith('/api/v1/advertisement');
}

export async function waitForCreatedAdvertisement(page, publish) {
    const [response] = await Promise.all([
        page.waitForResponse((candidate) => createAdvertisementRequestPattern(candidate.request())),
        publish(),
    ]);
    if (!response.ok()) {
        throw new Error(`Объявление не опубликовано: ${response.status()}`);
    }
    return response.json();
}

export async function getAdvertisement(request, id) {
    const response = await request.get('/api/v1/advertisement', { params: { id } });
    if (response.status() === 404) {
        return null;
    }
    if (!response.ok()) {
        throw new Error(`Не удалось получить объявление ${id}: ${response.status()}`);
    }
    return response.json();
}

export async function deleteAdvertisementIfExists(request, token, id) {
    await sleep(rateLimitDelay);
    const response = await request.delete('/api/v1/advertisement', {
        params: { id },
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.status();
}
