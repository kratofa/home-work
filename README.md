# Paylocity Tests

## Setup

Install dependencies:
```bash
npm install
```

Create `.env` file:
```env
BASE_URL=<your-api-url>
AUTH_TOKEN=<your-token>
LOGIN_USERNAME=<username>
LOGIN_PASSWORD=<password>
```

## Run Tests

All tests:
```bash
npm test
```

API tests only:
```bash
npm run test:api
```

Show browser:
```bash
npm run test:headed
```

View report:
```bash
npm run test:report
```

