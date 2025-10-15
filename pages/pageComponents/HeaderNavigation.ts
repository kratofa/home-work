import { Page, Locator } from '@playwright/test';

// Header navigation component
export class HeaderNavigation {
    readonly page: Page;
    readonly navbar: Locator;
    readonly navbarBrand: Locator;
    readonly logoutLink: Locator;

    constructor(page: Page) {
        this.page = page;
        
        this.navbar = this.page.locator('//nav[contains(@class, "navbar")]');
        this.navbarBrand = this.page.locator('//a[contains(@class, "navbar-brand")]');
        this.logoutLink = this.page.locator('//a[@href="/Prod/Account/LogOut"]');
    }
}

