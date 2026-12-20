import { test, expect } from '../../fixtures/ad.fixture.js';
import { createAdvertisementRequestPattern } from '../../helpers/advertisementsApi.js';
import { advertisementPhotoPath, makeAdvertisementDraft, pricePattern } from '../../helpers/testData.js';
import { AdPage } from '../../pages/adPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdsPage } from '../../pages/myAdsPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('Публикация объявления', async ({ authedPage, ads }) => {
    // Arrange
    const draft = makeAdvertisementDraft();
    const createAdPage = new CreateAdPage(authedPage);
    await createAdPage.openCreate();

    // Act
    await createAdPage.fillForm(draft, advertisementPhotoPath);
    const created = await createAdPage.publish();
    ads.track(created.id);
    await authedPage.waitForURL((url) => url.pathname === '/my/advertisements');

    // Assert
    const mainPage = new MainPage(authedPage);
    const profilePage = new ProfilePage(authedPage);
    const myAdsPage = new MyAdsPage(authedPage);
    await mainPage.openProfile();
    await profilePage.openMyAds();
    await expect(myAdsPage.heading).toHaveText('Мои объявления');
    await expect(myAdsPage.cardByTitle(draft.title).title).toHaveText(draft.title);

    const catalogPage = new CatalogPage(authedPage);
    await catalogPage.search(draft.title);
    const card = catalogPage.cardByTitle(draft.title);
    await expect(card.title).toHaveText(draft.title);

    await card.open();
    await authedPage.waitForURL(/\/advertisements\/[0-9a-f-]{36}$/);
    const adPage = new AdPage(authedPage);
    expect(adPage.uuidFromUrl(), 'Ожидали, что поиск открыл созданное объявление').toBe(created.id);
    await expect(adPage.title).toHaveText(draft.title);
    await expect(adPage.description).toHaveText(draft.description);
    await expect(adPage.price).toHaveText(pricePattern(draft.price));
    await expect(adPage.quantity).toHaveText(`В наличии ${draft.quantity} шт.`);
    await expect(adPage.photo(draft.title)).toBeVisible();
});

test('Пустая форма публикации', async ({ authedPage }) => {
    // Arrange
    const createAdPage = new CreateAdPage(authedPage);
    await createAdPage.openCreate();

    // Act
    await createAdPage.submit();

    // Assert
    await expect(createAdPage.form).toBeVisible();
    await expect(createAdPage.titleError).toHaveText('Введите название объявления');
    await expect(createAdPage.descriptionError).toHaveText('Добавьте описание');
    await expect(createAdPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
});

test('Цена выше максимума', async ({ authedPage }) => {
    // Arrange
    const draft = makeAdvertisementDraft({ price: 1_000_001 });
    const createAdPage = new CreateAdPage(authedPage);
    await createAdPage.openCreate();
    const createRequests = [];
    authedPage.on('request', (request) => {
        if (createAdvertisementRequestPattern(request)) {
            createRequests.push(request);
        }
    });

    // Act
    await createAdPage.fillForm(draft, advertisementPhotoPath);
    await createAdPage.submit();

    // Assert
    await expect(createAdPage.priceError).toHaveText(/Цена не должна превышать 1\s?000\s?000\s?₽/);
    await expect(createAdPage.form).toBeVisible();
    await expect(createAdPage.titleInput).toHaveValue(draft.title);
    await expect(createAdPage.descriptionInput).toHaveValue(draft.description);
    await expect(createAdPage.priceInput).toHaveValue('1000001');
    await expect(createAdPage.quantityInput).toHaveValue(String(draft.quantity));
    await expect(createAdPage.photoPreview).toHaveCount(1);
    expect(createRequests, 'Ожидали, что форма не отправит запрос на создание объявления').toHaveLength(0);
});

test('Количество выше максимума', async ({ authedPage }) => {
    // Arrange
    const draft = makeAdvertisementDraft({ quantity: 101 });
    const createAdPage = new CreateAdPage(authedPage);
    await createAdPage.openCreate();
    const createRequests = [];
    authedPage.on('request', (request) => {
        if (createAdvertisementRequestPattern(request)) {
            createRequests.push(request);
        }
    });

    // Act
    await createAdPage.fillForm(draft, advertisementPhotoPath);
    await createAdPage.submit();

    // Assert
    await expect(createAdPage.quantityError).toHaveText('Количество не должно превышать 100');
    await expect(createAdPage.form).toBeVisible();
    await expect(createAdPage.titleInput).toHaveValue(draft.title);
    await expect(createAdPage.descriptionInput).toHaveValue(draft.description);
    await expect(createAdPage.priceInput).toHaveValue(String(draft.price));
    await expect(createAdPage.quantityInput).toHaveValue('101');
    await expect(createAdPage.photoPreview).toHaveCount(1);
    expect(createRequests, 'Ожидали, что форма не отправит запрос на создание объявления').toHaveLength(0);
});

test('Страница публикации для гостя', async ({ page }) => {
    // Arrange
    const createAdPage = new CreateAdPage(page);
    const loginPage = new LoginPage(page);

    // Act
    await createAdPage.open('/advertisements/create');

    // Assert
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(loginPage.heading).toBeVisible();
});
