import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

type NamedLocator = { name: string; locator: Locator };

export class LoginPage extends BasePage {
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly headerButton: Locator;
    protected readonly pageUrl: string;
    readonly errorMessage: Locator;
    


    constructor (page: Page){
        super(page)
        this.pageUrl = '/Prod/Account/Login';
        this.expectedPathname = '/Prod/Account/Login';
        this.headerButton = page.locator("//a[@href='/Prod/Benefits']")
        this.usernameInput = page.getByTestId('Username');
        this.passwordInput = page.getByTestId('Password');
        this.loginButton = page.getByRole('button', {name: 'Log In'} )
        this.errorMessage = page.locator("//form/div[contains(@class,'validation-summary-errors')]")

        this.addImportant('Username input', this.usernameInput);
        this.addImportant('Password input', this.passwordInput);
        this.addImportant('Log In button', this.loginButton);
        this.addImportant('Header Benefits link', this.headerButton);

    }

    async login(username:string, password: string){
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

}