import { test as authedTest, expect } from './auth.fixture.js';
import { request as playwrightRequest } from '@playwright/test';
import { login } from '../helpers/auth.js';
import { baseURL, loadCredentials } from '../configs/environment.js';
import { createAdvertisement, deleteAdvertisementIfExists, getAdvertisement } from '../helpers/advertisementsApi.js';
import { advertisementPhotoPath, makeAdvertisementDraft } from '../helpers/testData.js';

const cleanupAttempts = 3;
const cleanupRetryDelay = 1000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sellerSession = async ({}, use) => {
    const apiContext = await playwrightRequest.newContext({ baseURL });
    try {
        const auth = await login(apiContext, loadCredentials());
        await use({ token: auth.token, user: auth.user });
    } finally {
        await apiContext.dispose();
    }
};

async function fetchAdvertisementForCleanup(request, id) {
    let lastError;
    for (let attempt = 0; attempt < cleanupAttempts; attempt++) {
        try {
            return await getAdvertisement(request, id);
        } catch (error) {
            lastError = error;
            await sleep(cleanupRetryDelay);
        }
    }
    throw lastError;
}

async function deleteTrackedAdvertisement(request, token, id) {
    let status;
    for (let attempt = 0; attempt < cleanupAttempts; attempt++) {
        status = await deleteAdvertisementIfExists(request, token, id);
        if (status === 204 || status === 403 || status === 404) {
            return status;
        }
        await sleep(cleanupRetryDelay);
    }
    throw new Error(`Не удалось удалить объявление ${id} при очистке данных: сервер ответил ${status}`);
}

export const test = authedTest.extend({
    sellerSession: [sellerSession, { scope: 'worker' }],
    ads: async ({ request, sellerSession }, use) => {
        const { token, user } = sellerSession;
        const trackedIds = [];

        await use({
            async prepare(overrides) {
                const advertisement = await createAdvertisement(request, token, makeAdvertisementDraft(overrides), advertisementPhotoPath);
                trackedIds.push(advertisement.id);
                return advertisement;
            },
            track(id) {
                if (!id) {
                    throw new Error('Не передан ID объявления, данные теста не будут очищены');
                }
                trackedIds.push(id);
            },
        });

        for (const id of trackedIds) {
            const advertisement = await fetchAdvertisementForCleanup(request, id);
            if (!advertisement) {
                continue;
            }
            if (advertisement.user_id !== user.id) {
                throw new Error(`Объявление ${id} принадлежит пользователю ${advertisement.user_id}, а не тестовому ${user.id}`);
            }
            await deleteTrackedAdvertisement(request, token, id);
        }
    },
});

export { expect };
