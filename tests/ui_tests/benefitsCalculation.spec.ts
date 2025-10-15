import { test, expect } from '@playwright/test';
import { BenefitsPage } from '@pages/BenefitsPage';
import { LoginPage } from '@pages/LoginPage';
import { EmployeesAPI } from 'api/EmployeesAPI';
import { generateUniqueUsername } from '../employeeTestData';

let employeesAPI: EmployeesAPI;
let createdEmployeeIds: string[] = [];

test.describe('Benefits calculation tests', () => {
  test.beforeEach(async ({ page, request }) => {
    employeesAPI = new EmployeesAPI(request);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
  });

  test.afterEach(async () => {
    // cleanup created employees
    for (const id of createdEmployeeIds) {
      await employeesAPI.deleteEmployee(id);
    }
    createdEmployeeIds = [];
  });

  test('employee with no dependents gets right deduction', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    // create employee with 0 dependents 
    const newEmployee = {
      firstName: 'Zero',
      lastName: `Dependents_${Date.now()}`,
      username: generateUniqueUsername(),
      dependants: 0,
      salary: 52000
    };

    const response = await employeesAPI.createEmployee(newEmployee);
    expect(response.status).toBe(200);
    expect(response.data.id).toBeDefined();
    const employeeId = response.data.id;
    createdEmployeeIds.push(employeeId);

    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    const row = await benefitsPage.employeesTable.findRowByUuid(employeeId);
    expect(row).not.toBeNull();
    
    await row!.verifyEmployeeData({
      firstName: newEmployee.firstName,
      lastName: newEmployee.lastName,
      dependants: '0',
      grossPay: '2000.00',
      benefitCost: '38.46',
      netPay: '1961.54'
    });
  });

  test('employee with 1 dependent gets right deduction', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    const newEmployee = {
      firstName: 'Single',
      lastName: `Dependent_${Date.now()}`,
      username: generateUniqueUsername(),
      dependants: 1,
      salary: 52000
    };

    const response = await employeesAPI.createEmployee(newEmployee);
    expect(response.status).toBe(200);
    expect(response.data.id).toBeDefined();
    createdEmployeeIds.push(response.data.id);

    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    const row = await benefitsPage.employeesTable.findRowByUuid(response.data.id);
    await row!.verifyEmployeeData({
      firstName: newEmployee.firstName,
      lastName: newEmployee.lastName,
      dependants: '1',
      grossPay: '2000.00',
      benefitCost: '57.69',
      netPay: '1942.31'
    });
  });

  test('employee with multiple dependents gets right deduction', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    const newEmployee = {
      firstName: 'Multiple',
      lastName: `Dependents_${Date.now()}`,
      username: generateUniqueUsername(),
      dependants: 4,
      salary: 52000
    };

    const response = await employeesAPI.createEmployee(newEmployee);
    expect(response.status).toBe(200);
    expect(response.data.id).toBeDefined();
    createdEmployeeIds.push(response.data.id);

    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    const row = await benefitsPage.employeesTable.findRowByUuid(response.data.id);
    await row!.verifyEmployeeData({
      firstName: newEmployee.firstName,
      lastName: newEmployee.lastName,
      dependants: '4',
      grossPay: '2000.00',
      benefitCost: '115.38',
      netPay: '1884.62'
    });
  });

  test('maximum dependents (32) should work correctly', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    // test the boundary case - 32 is max  allowed
    const newEmployee = {
      firstName: 'Maximum',
      lastName: `Dependents_${Date.now()}`,
      username: generateUniqueUsername(),
      dependants: 32,
      salary: 52000
    };

    const response = await employeesAPI.createEmployee(newEmployee);
    expect(response.status).toBe(200);
    expect(response.data.id).toBeDefined();
    createdEmployeeIds.push(response.data.id);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    const row = await benefitsPage.employeesTable.findRowByUuid(response.data.id);
    await row!.verifyEmployeeData({
      firstName: newEmployee.firstName,
      lastName: newEmployee.lastName,
      dependants: '32',
      grossPay: '2000.00',
      benefitCost: '653.85',
      netPay: '1346.15'
    });
  });
});
