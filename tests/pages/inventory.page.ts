import type { Locator, Page } from '@playwright/test';

export type PriceSort = 'low-to-high' | 'high-to-low';

export class InventoryPage {
  readonly productCards: Locator;
  readonly sortControl: Locator;
  readonly cartButton: Locator;

  constructor(private readonly page: Page) {
    this.productCards = page.locator('.inventory_item');
    this.sortControl = page.getByRole('combobox', { name: 'Sort products' });
    this.cartButton = page.getByRole('button', { name: /^Cart/ });
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.productCard(productName).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.productCard(productName).getByRole('button', { name: 'Remove' }).click();
  }

  async sortByPrice(sort: PriceSort): Promise<void> {
    const label = sort === 'low-to-high' ? 'Price (low to high)' : 'Price (high to low)';
    await this.sortControl.selectOption({ label });
  }

  productCard(productName: string): Locator {
    return this.productCards.filter({
      has: this.page.getByRole('button', { name: `View details for ${productName}` }),
    });
  }

  productNames(): Locator {
    return this.page.locator('.inventory_item_name');
  }

  productPrices(): Locator {
    return this.page.locator('.inventory_item_price');
  }

  cartBadge(): Locator {
    return this.page.locator('.shopping_cart_badge');
  }

  async openCart(): Promise<void> {
    await this.cartButton.click();
  }

  async logout(): Promise<void> {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByRole('button', { name: 'Logout' }).click();
  }
}
