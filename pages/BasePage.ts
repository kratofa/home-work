import { Page, Locator, expect } from '@playwright/test';

export type NamedLocator = { name: string; locator: Locator };

export type ExpectLoadedOptions = {
  timeout?: number;
  soft?: boolean;
  checkUrl?: boolean;
};

// Base page class for all pages to extend
export abstract class BasePage {
  protected readonly page: Page;
  protected abstract readonly pageUrl: string; // must be provided by child
  protected expectedPathname?: string;
  protected important: NamedLocator[] = [];
  constructor(page: Page) {
    this.page = page;
  }
  protected addImportant(name: string, locator: Locator) {
    this.important.push({ name, locator });
  }
  async expectLoaded(opts: ExpectLoadedOptions= {}) {
    const { timeout = 10_000, soft = false, checkUrl = true } = opts;
    const failures: string[] = [];
    const pageName = this.constructor.name;

    // Check URL if needed
    if (checkUrl && this.expectedPathname) {
      try {
        await expect
          .poll(() => new URL(this.page.url()).pathname.endsWith(this.expectedPathname!), { timeout })
          .toBe(true);
      } catch (error) {
        failures.push(`URL path does not match expected: ${this.expectedPathname}`);
      }
    }

    // Check all important elements and collect failures
    const elementChecks = this.important.map(async ({ name, locator }) => {
      try {
        await expect(locator, `${name} should be visible`).toBeVisible({ timeout });
        return { name, success: true };
      } catch (error) {
        return { name, success: false, error: error instanceof Error ? error.message : String(error) };
      }
    });

    const results = await Promise.all(elementChecks);

    // Collect all failures
    for (const result of results) {
      if (!result.success) {
        failures.push(`Element "${result.name}" is not visible`);
      }
    }

    // If there are failures and not using soft assertions, throw comprehensive error
    if (failures.length > 0 && !soft) {
      const failureDetails = failures.map(f => `  - ${f}`).join('\n');
      const expectedUrl = this.expectedPathname ? `Expected URL: ${this.expectedPathname}` : `Expected page: ${pageName}`;
      throw new Error(
        `${pageName} was not loaded correctly.\n` +
        `${expectedUrl}\n` +
        `Current URL: ${this.page.url()}\n` +
        `Failures detected:\n${failureDetails}`
      );
    }

    // If using soft assertions, still report but don't throw
    if (failures.length > 0 && soft) {
      for (const failure of failures) {
        await expect.soft(false, failure).toBe(true);
      }
    }
  }
  async goto(options?: Parameters<Page['goto']>[1]) {
    await this.page.goto(this.pageUrl, options)
}

  }