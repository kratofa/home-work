import { test, expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage'
import { BenefitsPage } from '@pages/BenefitsPage';

test.use({ storageState: { cookies: [], origins: [] } });

// error messages
const mainErrorMsg =
  'There were one or more problems that prevented you from logging in:';
const IncorrectCredentialsErrorrMsg = 'The specified username or password is incorrect.'
const missingUserNameErrorMsg = 'The Username field is required.'
const missingPasswordErrorMsg = 'The Password field is required.'

test('success login', async ({page}) => {
    const loginPage =  new LoginPage(page);
    const benefitsPage = new BenefitsPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
    await benefitsPage.expectLoaded()

});

test('click on Header', async({page}) => {
    const loignPage = new LoginPage(page);
    await loignPage.goto();
    await loignPage.expectLoaded()
    expect(loignPage.headerButton).toBeVisible()
    await loignPage.headerButton.click()
    await loignPage.expectLoaded()

});

type Case = {
  title: string;
  username: string;
  password: string;
  erorr_msg: string;
};

const badCreds: Case[] = [
  {
    title: 'invalid password',
    username: process.env.LOGIN_USERNAME!,
    password: '123456',
    erorr_msg: `${mainErrorMsg} ${IncorrectCredentialsErrorrMsg}`
  },
    
  {
    title: 'invalid user name',
    username: 'Test',
    password: process.env.LOGIN_PASSWORD!,
    erorr_msg: `${mainErrorMsg} ${IncorrectCredentialsErrorrMsg}`

  },
  {
    title: 'invalid user name and password',
    username: 'Test',
    password: 'adasdas',
    erorr_msg: `${mainErrorMsg} ${IncorrectCredentialsErrorrMsg}`

  },
    {
    title: 'empty user name',
    username: '',
    password: process.env.LOGIN_PASSWORD!,
    erorr_msg:`${mainErrorMsg} ${missingUserNameErrorMsg}`

  },
  {
    title: 'empty password',
    username: process.env.LOGIN_USERNAME!,
    password: '',
    erorr_msg: `${mainErrorMsg} ${missingPasswordErrorMsg}`
  },
 {
    title: 'empty credantials',
    username: '',
    password: '',
    erorr_msg: `${mainErrorMsg} ${missingUserNameErrorMsg} ${missingPasswordErrorMsg}`
  },
];

test.describe('Login negative cases', () => {
  for (const c of badCreds) {
    test(c.title, async ({ page }) => {
      const login = new LoginPage(page);

      await login.goto();
      await login.expectLoaded();

      await login.login(c.username, c.password);

      await expect(login.errorMessage).toBeVisible();
      await expect(login.errorMessage).toHaveAttribute('data-valmsg-summary', 'true');

      await expect(login.errorMessage).toHaveText(c.erorr_msg)
    });
  }
});

test.describe('Logout functionality', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
  });

  test('logout functionality', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    const loginPage = new LoginPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    // Verify logout link is visible
    await expect(benefitsPage.header.logoutLink).toBeVisible();
    
    // Click logout
    await benefitsPage.header.logoutLink.click();
    
    // Verify redirected to login page
    await loginPage.expectLoaded();
  });
});

