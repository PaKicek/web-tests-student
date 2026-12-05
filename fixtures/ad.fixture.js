import { test as authedTest, expect } from './auth.fixture.js';
import { request as playwrightRequest } from '@playwright/test';
import { login } from '../helpers/auth.js';
import { baseURL, loadCredentials } from '../configs/environment.js';
import { createAdvertisement, deleteAdvertisementIfExists, getAdvertisement } from '../helpers/advertisementsApi.js';
import { advertisementPhotoPath, makeAdvertisementDraft } from '../helpers/testData.js';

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
                if (id) {
                    trackedIds.push(id);
                }
            },
        });

        for (const id of trackedIds) {
            for (let attempt = 0; attempt < 3; attempt++) {
                const advertisement = await getAdvertisement(request, id).catch(() => null);
                if (!advertisement || advertisement.user_id !== user.id) {
                    break;
                }
                const status = await deleteAdvertisementIfExists(request, token, id);
                if (status === 204 || status === 403 || status === 404) {
                    break;
                }
                await sleep(1000);
            }
        }
    },
});

export { expect };
