import { test, expect } from '@playwright/test';
import { BenefitsPage } from '@pages/BenefitsPage';
import { LoginPage } from '@pages/LoginPage';
import { EmployeesAPI } from 'api/EmployeesAPI';
import { validEmployees, updateEmployees, invalidEmployees, boundaryEmployees } from '../employeeTestData';

let employeesAPI: EmployeesAPI;
let createdEmployeeIds: string[] = [];

test.describe('Authentication and Access Control', () => {
  test('should redirect unauthorized user to login page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await loginPage.expectLoaded();
  });
});

test.describe('Basic Page Loading', () => {
  test.beforeEach(async ({ page, request }) => {
    employeesAPI = new EmployeesAPI(request);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
  });

  test('benefits page loads correctly after login', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
  });
});

test.describe('Create Employee', () => {
  test.beforeEach(async ({ page, request }) => {
    employeesAPI = new EmployeesAPI(request);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
  });

  test.afterEach(async () => {
    // cleanup all the employees we created during tests
    for (const id of createdEmployeeIds) {
      try {
        await employeesAPI.deleteEmployee(id);
      } catch (error) {
        console.log(`Failed to cleanup employee ${id}:`, error);
      }
    }
    createdEmployeeIds = [];
  });

  test('can add new employee through the UI', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    const newEmployee = validEmployees.basicEmployee();
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    const initialRowCount = await benefitsPage.employeesTable.getRowCount();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    // check that we're in add mode not edit mode
    await expect(benefitsPage.employeeModal.addButton).toBeVisible();
    await expect(benefitsPage.employeeModal.updateButton).toBeHidden();
    
    await benefitsPage.employeeModal.addNewEmployee(
      newEmployee.firstName!,
      newEmployee.lastName!,
      newEmployee.dependants!.toString()
    );
    await benefitsPage.employeeModal.modal.waitFor({ state: 'hidden' });
    
    // verify the new employee appears in the table
    await expect(benefitsPage.employeesTable.tableRows).toHaveCount(initialRowCount + 1, {
      timeout: 10000
    });
    
    // Search for the newly created employee by last name (table is sorted by UUID)
    const employeeRow = await benefitsPage.employeesTable.findRowByLastName(newEmployee.lastName!);
    expect(employeeRow).not.toBeNull();
    
    // Verify employee data using helper method
    await employeeRow!.verifyEmployeeData({
      firstName: newEmployee.firstName!,
      lastName: newEmployee.lastName!,
      dependants: newEmployee.dependants!.toString()
    });
    
    // Track for cleanup
    const employeeId = await employeeRow!.getUuid();
    if (employeeId) {
      createdEmployeeIds.push(employeeId);
    }
  });
});

test.describe('Update Employee', () => {
  test.beforeEach(async ({ page, request }) => {
    employeesAPI = new EmployeesAPI(request);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
  });

  test.afterEach(async () => {
    for (const id of createdEmployeeIds) {
      try {
        await employeesAPI.deleteEmployee(id);
      } catch (error) {
        console.log(`Failed to cleanup employee ${id}:`, error);
      }
    }
    createdEmployeeIds = [];
  });

  test('editing employee data works correctly', async ({ page }) => {
    // first create an employee via API 
    const benefitsPage = new BenefitsPage(page);
    const newEmployee = validEmployees.basicEmployee();
    const response = await employeesAPI.createEmployee(newEmployee);
    expect(response.status).toBe(200);
    const employeeId = response.data.id;
    createdEmployeeIds.push(employeeId);

    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    // find the employee we just created
    const employeeRow = await benefitsPage.employeesTable.findRowByUuid(employeeId);
    expect(employeeRow).not.toBeNull();
    
    await employeeRow!.clickEdit();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    // make sure we're in edit mode
    await expect(benefitsPage.employeeModal.updateButton).toBeVisible();
    await expect(benefitsPage.employeeModal.addButton).toBeHidden();
    
    const updatedEmployee = updateEmployees.updatedEmployee(employeeId, newEmployee.username!);
    const newFirstName = updatedEmployee.firstName!;
    const newLastName = updatedEmployee.lastName!;
    const newDependants = updatedEmployee.dependants!.toString();
    
    await benefitsPage.employeeModal.updateEmployee(newFirstName, newLastName, newDependants);
    
    await benefitsPage.employeeModal.modal.waitFor({ state: 'hidden' });
    
    // wait for changes to be reflected in the table
    await expect(async () => {
      const updatedEmployeeRow = await benefitsPage.employeesTable.findRowByUuid(employeeId);
      expect(updatedEmployeeRow).not.toBeNull();
      await updatedEmployeeRow!.verifyEmployeeData({
        firstName: newFirstName,
        lastName: newLastName,
        dependants: newDependants
      });
    }).toPass({ timeout: 10000 });
  });
});

test.describe('Delete Employee', () => {
  test.beforeEach(async ({ page, request }) => {
    employeesAPI = new EmployeesAPI(request);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
  });

  test('deleting an employee removes it from the table', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    // create employee first
    const newEmployee = validEmployees.deleteEmployee();
    const response = await employeesAPI.createEmployee(newEmployee);
    expect(response.status).toBe(200);
    const employeeId = response.data.id;
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    const initialRowCount = await benefitsPage.employeesTable.getRowCount();
    
    const employeeRow = await benefitsPage.employeesTable.findRowByUuid(employeeId);
    expect(employeeRow).not.toBeNull();
    
    const employeeData = await employeeRow!.getEmployeeData();
    
    await employeeRow!.clickDelete();
    await benefitsPage.deleteModal.modal.waitFor({ state: 'visible' });
    
    // verify the modal shows the correct employee info
    await expect(benefitsPage.deleteModal.deleteFirstNameSpan).toHaveText(employeeData.firstName!);
    await expect(benefitsPage.deleteModal.deleteLastNameSpan).toHaveText(employeeData.lastName!);
    
    await benefitsPage.deleteModal.confirmDelete();
    
    await benefitsPage.deleteModal.modal.waitFor({ state: 'hidden' });
    
    // make sure the employee is gone from the table
    await expect(benefitsPage.employeesTable.tableRows).toHaveCount(initialRowCount - 1, {
      timeout: 10000
    });
  });
});

test.describe('Create Employee - Negative Tests', () => {
  test.beforeEach(async ({ page, request }) => {
    employeesAPI = new EmployeesAPI(request);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
  });

  test('should not create employee with empty first name', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    const employee = validEmployees.basicEmployee();
    await benefitsPage.employeeModal.addNewEmployee('', employee.lastName!, employee.dependants!.toString());
    
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    throw new Error('No validation errors shown - this should fail but it doesnt');
  });

  test('should not create employee with empty last name', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    const employee = validEmployees.basicEmployee();
    await benefitsPage.employeeModal.addNewEmployee(employee.firstName!, '', employee.dependants!.toString());
    
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    throw new Error('Expected validation error for empty last name');
  });

  test('should not create employee with invalid dependants', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    const employee = validEmployees.basicEmployee();
    await benefitsPage.employeeModal.addNewEmployee(employee.firstName!, employee.lastName!, 'invalid');
      
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    throw new Error('Should reject invalid dependants value');
  });

  test('should not create employee with negative dependants', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    const negativeData = boundaryEmployees.negativeDependants();
    await benefitsPage.employeeModal.addNewEmployee(negativeData.firstName!, negativeData.lastName!, negativeData.dependants!.toString());
    
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });

    throw new Error('Negative dependants should not be allowed');
  });

  test('should not create employee with all empty fields', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    await benefitsPage.employeeModal.addNewEmployee('', '', '');
    
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    
    throw new Error('All empty fields should trigger validation error');
  });

});

test.describe('Testing field limits and boundaries', () => {
  test.beforeEach(async ({ page, request }) => {
    employeesAPI = new EmployeesAPI(request);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await loginPage.login(process.env.LOGIN_USERNAME!, process.env.LOGIN_PASSWORD!);
  });

  test.afterEach(async () => {
    for (const id of createdEmployeeIds) {
      try {
        await employeesAPI.deleteEmployee(id);
      } catch (error) {
        console.log(`Failed to cleanup employee ${id}:`, error);
      }
    }
    createdEmployeeIds = [];
  });

  test('should accept valid dependants boundaries - 0 and 32', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    const initialRowCount = await benefitsPage.employeesTable.getRowCount();
    
    // Test minimum boundary (0)
    const minEmployee = boundaryEmployees.minDependants();
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    await benefitsPage.employeeModal.addNewEmployee(
      minEmployee.firstName!,
      minEmployee.lastName!,
      minEmployee.dependants!.toString()
    );
    await benefitsPage.employeeModal.modal.waitFor({ state: 'hidden' });
    
    await expect(benefitsPage.employeesTable.tableRows).toHaveCount(initialRowCount + 1, {
      timeout: 10000
    });
    
    // Search for the newly created employee by last name (table is sorted by UUID)
    let employeeRow = await benefitsPage.employeesTable.findRowByLastName(minEmployee.lastName!);
    expect(employeeRow).not.toBeNull();
    await employeeRow!.verifyEmployeeData({
      firstName: minEmployee.firstName!,
      lastName: minEmployee.lastName!,
      dependants: minEmployee.dependants!.toString()
    });
    
    let employeeId = await employeeRow!.getUuid();
    if (employeeId) {
      createdEmployeeIds.push(employeeId);
    }
    
    // Test maximum boundary (32)
    const maxEmployee = boundaryEmployees.maxDependants();
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    await benefitsPage.employeeModal.addNewEmployee(
      maxEmployee.firstName!,
      maxEmployee.lastName!,
      maxEmployee.dependants!.toString()
    );
    await benefitsPage.employeeModal.modal.waitFor({ state: 'hidden' });
    
    await expect(benefitsPage.employeesTable.tableRows).toHaveCount(initialRowCount + 2, {
      timeout: 10000
    });
    
    // Search for the newly created employee by last name (table is sorted by UUID)
    employeeRow = await benefitsPage.employeesTable.findRowByLastName(maxEmployee.lastName!);
    expect(employeeRow).not.toBeNull();
    await employeeRow!.verifyEmployeeData({
      firstName: maxEmployee.firstName!,
      lastName: maxEmployee.lastName!,
      dependants: maxEmployee.dependants!.toString()
    });
    
    employeeId = await employeeRow!.getUuid();
    if (employeeId) {
      createdEmployeeIds.push(employeeId);
    }
  });

  test('should reject invalid dependants boundaries', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    const overMaxEmployee = boundaryEmployees.overMaxDependants();
    await benefitsPage.employeeModal.addNewEmployee(overMaxEmployee.firstName!, overMaxEmployee.lastName!, overMaxEmployee.dependants!.toString());
    
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    throw new Error('Should not allow more than 32 dependants');
  });

  test('should accept valid name length boundary', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    const initialRowCount = await benefitsPage.employeesTable.getRowCount();
    const maxNameEmployee = boundaryEmployees.maxNameLength();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    await benefitsPage.employeeModal.addNewEmployee(
      maxNameEmployee.firstName!,
      maxNameEmployee.lastName!,
      maxNameEmployee.dependants!.toString()
    );
    await benefitsPage.employeeModal.modal.waitFor({ state: 'hidden' });
    
    await expect(benefitsPage.employeesTable.tableRows).toHaveCount(initialRowCount + 1, {
      timeout: 10000
    });
    
    // Search for the newly created employee by last name (table is sorted by UUID)
    const employeeRow = await benefitsPage.employeesTable.findRowByLastName(maxNameEmployee.lastName!);
    expect(employeeRow).not.toBeNull();
    await employeeRow!.verifyEmployeeData({
      firstName: maxNameEmployee.firstName!,
      lastName: maxNameEmployee.lastName!,
      dependants: maxNameEmployee.dependants!.toString()
    });
    
    const employeeId = await employeeRow!.getUuid();
    if (employeeId) {
      createdEmployeeIds.push(employeeId);
    }
  });

  test('should reject invalid name length boundary', async ({ page }) => {
    const benefitsPage = new BenefitsPage(page);
    
    await benefitsPage.goto();
    await benefitsPage.expectLoaded();
    
    await benefitsPage.addEmployeeButton.click();
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    const tooLongEmployee = boundaryEmployees.tooLongName();
    await benefitsPage.employeeModal.addNewEmployee(tooLongEmployee.firstName!, tooLongEmployee.lastName!, tooLongEmployee.dependants!.toString());
    
    await benefitsPage.employeeModal.modal.waitFor({ state: 'visible' });
    
    throw new Error('Names too long - should be rejected but arent');
  });
});
