import { expect, test } from '@playwright/test';
import { CartPage } from './pages/cart.page';
import { CheckoutPage } from './pages/checkout.page';
import { InventoryPage } from './pages/inventory.page';
import { LoginPage } from './pages/login.page';
import { users } from './config/users';

const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  onesie: 'Sauce Labs Onesie',
};

const expectedProductNames = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Sauce Labs Fleece Jacket',
  'Sauce Labs Onesie',
  'Test.allTheThings() T-Shirt (Red)',
];

test('TC01 standard user logs in and sees all six products', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.open();
  await loginPage.login(users.standard.username, users.standard.password);

  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(page.getByText('Products', { exact: true })).toBeVisible();
  await expect(inventoryPage.productCards).toHaveCount(6);
});

test('TC02 locked-out user sees an access error', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.open();
  await loginPage.login(users.lockedOut.username, users.lockedOut.password);

  await expect(loginPage.errorMessage).toContainText('locked out');
  await loginPage.expectLoginPage();
  await expect(page).not.toHaveURL(/\/inventory\.html$/);
});

const priceSortCases = [
  {
    id: 'TC09',
    sort: 'low-to-high',
    expectedPrices: ['$7.99', '$9.99', '$15.99', '$15.99', '$29.99', '$49.99'],
  },
  {
    id: 'TC10',
    sort: 'high-to-low',
    expectedPrices: ['$49.99', '$29.99', '$15.99', '$15.99', '$9.99', '$7.99'],
  },
] as const;

for (const sortCase of priceSortCases) {
  test(`${sortCase.id} sorts the complete product list by price ${sortCase.sort}`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.open();
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.sortByPrice(sortCase.sort);

    await expect(inventoryPage.productCards).toHaveCount(6);
    await expect(inventoryPage.productPrices()).toHaveText(sortCase.expectedPrices);
    const displayedProductNames = await inventoryPage.productNames().allTextContents();
    expect(displayedProductNames.sort()).toEqual([...expectedProductNames].sort());
  });
}

test('TC12 adds two products, removes them, and checks the badge and cart contents', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);

  await loginPage.open();
  await loginPage.login(users.standard.username, users.standard.password);
  await inventoryPage.addProductToCart(products.backpack);
  await expect(inventoryPage.cartBadge()).toHaveText('1');
  await inventoryPage.addProductToCart(products.bikeLight);
  await expect(inventoryPage.cartBadge()).toHaveText('2');

  await inventoryPage.removeProductFromCart(products.backpack);
  await expect(inventoryPage.cartBadge()).toHaveText('1');
  await inventoryPage.openCart();
  await expect(cartPage.productNames()).toHaveText([products.bikeLight]);

  await cartPage.continueShopping();
  await inventoryPage.removeProductFromCart(products.bikeLight);
  await expect(inventoryPage.cartBadge()).toHaveCount(0);
  await expect(inventoryPage.productCard(products.backpack).getByRole('button', { name: 'Add to cart' })).toBeVisible();
  await expect(inventoryPage.productCard(products.bikeLight).getByRole('button', { name: 'Add to cart' })).toBeVisible();
});

test('TC13 removes one of two cart items and keeps the remaining item', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);

  await loginPage.open();
  await loginPage.login(users.standard.username, users.standard.password);
  await inventoryPage.addProductToCart(products.backpack);
  await inventoryPage.addProductToCart(products.bikeLight);
  await inventoryPage.openCart();

  await expect(cartPage.productNames()).toHaveText([products.backpack, products.bikeLight]);
  await cartPage.removeProduct(products.bikeLight);
  await expect(inventoryPage.cartBadge()).toHaveText('1');
  await expect(cartPage.productNames()).toHaveText([products.backpack]);

  await cartPage.continueShopping();
  await expect(inventoryPage.productCard(products.bikeLight).getByRole('button', { name: 'Add to cart' })).toBeVisible();
});

const missingCheckoutFields = [
  {
    id: 'TC15',
    fieldName: 'First Name',
    missingField: 'firstName',
  },
  {
    id: 'TC16',
    fieldName: 'Last Name',
    missingField: 'lastName',
  },
  {
    id: 'TC17',
    fieldName: 'Postal Code',
    missingField: 'postalCode',
  },
] as const;

for (const checkoutCase of missingCheckoutFields) {
  test(`${checkoutCase.id} rejects checkout when ${checkoutCase.fieldName.toLowerCase()} is missing`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.open();
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.addProductToCart(products.onesie);
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutPage.fillInformation(
      checkoutCase.missingField === 'firstName' ? '' : 'Sunil',
      checkoutCase.missingField === 'lastName' ? '' : 'Kumar',
      checkoutCase.missingField === 'postalCode' ? '' : '638401',
    );
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toContainText(`${checkoutCase.fieldName} is required`);
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
  });
}

test('TC19-TC20 completes checkout, verifies the total, and leaves the cart empty', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);

  await loginPage.open();
  await loginPage.login(users.standard.username, users.standard.password);
  await inventoryPage.addProductToCart(products.backpack);
  await inventoryPage.addProductToCart(products.bikeLight);
  await inventoryPage.openCart();
  await cartPage.checkout();
  await checkoutPage.fillInformation('Sunil', 'Kumar', '638401');
  await checkoutPage.continue();

  const itemTotalText = await checkoutPage.itemTotal.textContent();
  const taxText = await checkoutPage.tax.textContent();
  const totalText = await checkoutPage.total.textContent();
  expect(itemTotalText).toContain('$39.98');
  expect(taxText).toContain('$3.20');
  expect(totalText).toContain('$43.18');
  expect(currencyToCents(totalText)).toBe(currencyToCents(itemTotalText) + currencyToCents(taxText));

  await checkoutPage.finish();
  await expect(page.getByText('Thank you for your order!', { exact: true })).toBeVisible();
  await expect(inventoryPage.cartButton).toHaveAccessibleName('Cart, empty');
  await inventoryPage.openCart();
  await expect(cartPage.cartItems).toHaveCount(0);
});

test('TC22 redirects a logged-out user away from the products URL', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.open();
  await loginPage.login(users.standard.username, users.standard.password);
  await inventoryPage.addProductToCart(products.backpack);
  await inventoryPage.logout();
  await expect(loginPage.usernameInput).toBeVisible();

  await page.goto('/inventory.html');

  await expect(page).toHaveURL(/\/$/);
  await loginPage.expectLoginPage();
  await expect(page.getByText('Products', { exact: true })).toHaveCount(0);
});

function currencyToCents(text: string | null): number {
  const amount = text?.match(/\$(\d+\.\d{2})/)?.[1];
  if (!amount) {
    throw new Error(`Could not read a currency amount from "${text}"`);
  }
  return Math.round(Number(amount) * 100);
}
