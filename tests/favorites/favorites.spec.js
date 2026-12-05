import { test, expect } from '../../fixtures/ad.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('Пустое избранное', async ({ page }) => {
    // Arrange
    const favoritesPage = new FavoritesPage(page);

    // Act
    await favoritesPage.openFavorites();

    // Assert
    await expect(favoritesPage.heading).toHaveText('Избранное');
    await expect(favoritesPage.emptyMessage).toBeVisible();
    await expect(favoritesPage.cards, 'Ожидали, что в избранном нет карточек').toHaveCount(0);
});

test('Добавление в избранное из каталога', async ({ page, ads }) => {
    // Arrange
    const advertisement = await ads.prepare();
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);
    await catalogPage.search(advertisement.title);
    const card = catalogPage.cardByTitle(advertisement.title);

    // Act
    await card.toggleFavorite();

    // Assert
    expect(await card.isFavoriteSelected(), 'Ожидали, что сердечко карточки в каталоге стало выбранным').toBe(true);
    await favoritesPage.openFavorites();
    const favoriteCard = favoritesPage.cardByTitle(advertisement.title);
    await expect(favoriteCard.title).toHaveText(advertisement.title);
    expect(await favoriteCard.uuid(), 'Ожидали, что в избранное попало созданное объявление').toBe(advertisement.id);
});

test('Избранное после обновления страницы', async ({ page, ads }) => {
    // Arrange
    const advertisement = await ads.prepare();
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);
    await catalogPage.search(advertisement.title);
    await catalogPage.cardByTitle(advertisement.title).toggleFavorite();
    await favoritesPage.openFavorites();

    // Act
    await favoritesPage.reload();

    // Assert
    const card = favoritesPage.cardByTitle(advertisement.title);
    await expect(card.title).toHaveText(advertisement.title);
    expect(await card.isFavoriteSelected(), 'Ожидали, что после обновления страницы сердечко осталось выбранным').toBe(true);
});

test('Удаление из избранного', async ({ page, ads }) => {
    // Arrange
    const advertisement = await ads.prepare();
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);
    await catalogPage.search(advertisement.title);
    await catalogPage.cardByTitle(advertisement.title).toggleFavorite();
    await favoritesPage.openFavorites();

    // Act
    await favoritesPage.cardByTitle(advertisement.title).toggleFavorite();

    // Assert
    await expect(favoritesPage.cards, 'Ожидали, что после удаления в избранном не осталось карточек').toHaveCount(0);
    await expect(favoritesPage.emptyMessage).toBeVisible();
    await catalogPage.search(advertisement.title);
    const card = catalogPage.cardByTitle(advertisement.title);
    expect(await card.isFavoriteSelected(), 'Ожидали, что в каталоге сердечко удалённого объявления не выбрано').toBe(false);
});

test('Поиск по избранному без совпадений', async ({ page, ads }) => {
    // Arrange
    const first = await ads.prepare();
    const second = await ads.prepare();
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);
    for (const advertisement of [first, second]) {
        await catalogPage.search(advertisement.title);
        await catalogPage.cardByTitle(advertisement.title).toggleFavorite();
    }
    await favoritesPage.openFavorites();

    // Act
    await favoritesPage.searchInFavorites('несуществующее-слово');

    // Assert
    await expect(favoritesPage.cards, 'Ожидали, что поиск не найдёт карточек в избранном').toHaveCount(0);
    await expect(favoritesPage.emptyMessage).toBeVisible();

    // Act
    await favoritesPage.clearSearch();

    // Assert
    for (const advertisement of [first, second]) {
        const card = favoritesPage.cardByTitle(advertisement.title);
        await expect(card.title).toHaveText(advertisement.title);
        expect(await card.isFavoriteSelected(), `Ожидали, что сердечко объявления «${advertisement.title}» выбрано`).toBe(true);
    }
});
