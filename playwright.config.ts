import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
dotenv.config({ quiet: true });
const baseURL = process.env.BASE_URL
/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({

  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI or when backend is flaky */
  retries: process.env.CI ? 2 : 2, // Enable retries even locally due to flaky backend
  /* Run all tests in single worker */
  workers: 2,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html'],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }]
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // baseURL: 'http://127.0.0.1:3000',
    baseURL,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    testIdAttribute: 'id',
  },

  /* Configure projects for major browsers */
  projects: [
    // API tests - run only once, no browser needed
    {
      name: 'api-tests',
      testMatch: '**/api_tests/**/*.spec.ts',
      use: {
        // No browser configuration needed for API tests
      },
    },

    // UI tests - run per browser
    {
      name: 'chromium',
      testMatch: '**/ui_tests/**/*.spec.ts',
      use: { 
        ...devices['Desktop Chrome'],  
        headless: true,
        launchOptions: {
          slowMo: 500,
        },
      },
    },

    // {
    //   name: 'mobile-chrome',
    //   testMatch: '**/ui_tests/**/*.spec.ts',
    //   use: {
    //     ...devices['Pixel 5'],
    //     headless: false,
    //     launchOptions: {
    //       slowMo: 500,
    //     },
    //   },
    // },

    // {
    //   name: 'firefox',
    //   testMatch: '**/ui_tests/**/*.spec.ts',
    //   use: { 
    //     ...devices['Desktop Firefox'],
    //     launchOptions: {
    //       slowMo: 200,
    //     },
    //   },
    // },

    // {
    //   name: 'webkit',
    //   testMatch: '**/ui_tests/**/*.spec.ts',
    //   use: { 
    //     ...devices['Desktop Safari'],
    //     launchOptions: {
    //       slowMo: 200,
    //     },
    //   },
    // },
  ],

});

