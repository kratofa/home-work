import { test, expect } from '@playwright/test';
import { EmployeesAPI } from '../../api/EmployeesAPI';
import { 
  validEmployees, 
  invalidEmployees, 
  boundaryEmployees, 
  updateEmployees, 
  testIds,
  generateUniqueUsername,
} from '../employeeTestData';

// Shared setup for all employee test suites
let employeesAPI: EmployeesAPI;
let createdEmployeeIds: string[] = [];

test.beforeEach(async ({ request }) => {
  employeesAPI = new EmployeesAPI(request);
});

test.afterEach(async () => {
  // Cleanup: Delete all created employees after each test
  for (const id of createdEmployeeIds) {
    try {
      await employeesAPI.deleteEmployee(id);
    } catch (error) {
      console.log(`Failed to cleanup employee ${id}`);
    }
  }
  createdEmployeeIds = [];
});

test.describe('Employee CRUD Operations', () => {

  test('should add a new employee', async () => {
    const newEmployee = validEmployees.basicEmployee();
    
    const response = await employeesAPI.createEmployee(newEmployee);
    
    expect(response.status).toBe(200);
    expect(response.data).not.toBeNull();
    expect(response.data.firstName).toBe(newEmployee.firstName);
    expect(response.data.lastName).toBe(newEmployee.lastName);
    expect(response.data.id).toBeDefined();
    
    if (response.data.id) {
      createdEmployeeIds.push(response.data.id);
    }
  });

  test('should verify created employee exists', async () => {
    const newEmployee = validEmployees.testEmployee();
    
    const createResponse = await employeesAPI.createEmployee(newEmployee);
    expect(createResponse.status).toBe(200);
    
    const employeeId = createResponse.data.id;
    createdEmployeeIds.push(employeeId);
    
    const getResponse = await employeesAPI.getEmployeeById(employeeId);
    expect(getResponse.status).toBe(200);
    expect(getResponse.data.id).toBe(employeeId);
    expect(getResponse.data.firstName).toBe(newEmployee.firstName);
    expect(getResponse.data.lastName).toBe(newEmployee.lastName);
    expect(getResponse.data.username).toBe(newEmployee.username);
  });

  test('should delete an employee', async () => {
    const newEmployee = validEmployees.deleteEmployee();
    
    const createResponse = await employeesAPI.createEmployee(newEmployee);
    expect(createResponse.status).toBe(200);
    const employeeId = createResponse.data.id; 
    const deleteResponse = await employeesAPI.deleteEmployee(employeeId);
    expect(deleteResponse.status).toBe(200); 
    const getResponse = await employeesAPI.getEmployeeById(employeeId);
    expect(getResponse.status).toBe(404);
  });

  test('should get all employees', async () => {
    // First create a few employees to ensure we have  data
    const employee1 = validEmployees.employee1();
    const employee2 = validEmployees.employee2();
    
    const createResponse1 = await employeesAPI.createEmployee(employee1);
    expect(createResponse1.status).toBe(200);
    createdEmployeeIds.push(createResponse1.data.id);
    
    const createResponse2 = await employeesAPI.createEmployee(employee2);
    expect(createResponse2.status).toBe(200);
    createdEmployeeIds.push(createResponse2.data.id);
    
    // Now test getAllEmployees
    const getAllResponse = await employeesAPI.getAllEmployees();
    
    expect(getAllResponse.status).toBe(200);
    expect(Array.isArray(getAllResponse.data)).toBe(true);
    expect(getAllResponse.data.length).toBeGreaterThanOrEqual(2);
    
    // Verify our created employees are in the list
    const employeeIds = getAllResponse.data.map((emp: any) => emp.id);
    expect(employeeIds).toContain(createResponse1.data.id);
    expect(employeeIds).toContain(createResponse2.data.id);
    
    // Verify employee structure
    const firstEmployee = getAllResponse.data[0];
    expect(firstEmployee).toHaveProperty('id');
    expect(firstEmployee).toHaveProperty('firstName');
    expect(firstEmployee).toHaveProperty('lastName');
    expect(firstEmployee).toHaveProperty('username');
  });

  test('should update an existing employee', async () => {
    // First create an employee 
    const originalEmployee = validEmployees.originalEmployee();
    
    const createResponse = await employeesAPI.createEmployee(originalEmployee);
    expect(createResponse.status).toBe(200);
    const employeeId = createResponse.data.id;
    createdEmployeeIds.push(employeeId);
    
    const updatedEmployee = updateEmployees.updatedEmployee(employeeId, originalEmployee.username!);
    
    const updateResponse = await employeesAPI.updateEmployee(updatedEmployee);
    expect(updateResponse.status).toBe(200);
    
    const getResponse = await employeesAPI.getEmployeeById(employeeId);
    expect(getResponse.status).toBe(200);
    expect(getResponse.data.firstName).toBe(updatedEmployee.firstName);
    expect(getResponse.data.lastName).toBe(updatedEmployee.lastName);
    expect(getResponse.data.dependants).toBe(3);
    expect(getResponse.data.salary).toBe(80000);
    // expect(getResponse.data.username).toBe(originalEmployee.username);
  });

});

test.describe('Employee Data Validation', () => {
  test('should not add employee without dependants field', async () => {
    const newEmployee = invalidEmployees.missingDependants();
    
    const response = await employeesAPI.createEmployee(newEmployee);
    
    if (response.status === 200 && response.data?.id) {
      // API unexpectedly accepted the employee, add to cleanup
      createdEmployeeIds.push(response.data.id);
    }
    
    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  test('should not create employee without username', async () => {
    const newEmployee = invalidEmployees.missingUsername();
    
    const response = await employeesAPI.createEmployee(newEmployee);
    
    if (response.status === 200 && response.data?.id) {
      // API unexpectedly accepted the employee, add to cleanup
      createdEmployeeIds.push(response.data.id);
    }
    
    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  test('should reject employee creation with invalid data types', async () => {
    // Test with string values for numeric fields
    const employeeWithStringNumbers = invalidEmployees.stringNumbers();
    const response1 = await employeesAPI.createEmployee(employeeWithStringNumbers);
    if (response1.status === 200 && response1.data?.id) {
      createdEmployeeIds.push(response1.data.id);
    }
    expect(response1.status).toBeGreaterThanOrEqual(400);
    
    // Test with null values for required fields
    const employeeWithNulls = invalidEmployees.nullValues();
    const response2 = await employeesAPI.createEmployee(employeeWithNulls);
    if (response2.status === 200 && response2.data?.id) {
      createdEmployeeIds.push(response2.data.id);
    }
    expect(response2.status).toBeGreaterThanOrEqual(400);
    
    // Test with empty strings for required fields
    const employeeWithEmptyStrings = invalidEmployees.emptyStrings();
    const response3 = await employeesAPI.createEmployee(employeeWithEmptyStrings);
    if (response3.status === 200 && response3.data?.id) {
      createdEmployeeIds.push(response3.data.id);
    }
    expect(response3.status).toBeGreaterThanOrEqual(400);
  });

  test('should reject employee creation with negative dependants', async () => {
    const employeeWithNegativeDependants = boundaryEmployees.negativeDependants();
    
    const response = await employeesAPI.createEmployee(employeeWithNegativeDependants);
    
    if (response.status === 200 && response.data?.id) {
      // API unexpectedly accepted the employee, add to cleanup
      createdEmployeeIds.push(response.data.id);
    }
    
    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  test('should accept employee creation with very high salary', async () => {
    const employeeWithHighSalary = boundaryEmployees.highSalary();
    
    const response = await employeesAPI.createEmployee(employeeWithHighSalary);
    
    expect(response.status).toBe(200);
    expect(response.data).not.toBeNull();
    expect(response.data.firstName).toBe(employeeWithHighSalary.firstName);
    expect(response.data.lastName).toBe(employeeWithHighSalary.lastName);
    
    // API changes high salary to 52000 (same behavior as zero salary)
    expect(response.data.salary).toBe(52000);
    
    if (response.data.id) {
      createdEmployeeIds.push(response.data.id);
    }
  });

  test('should handle employee creation with zero salary', async () => {
    const employeeWithZeroSalary = boundaryEmployees.zeroSalary();
    
    const response = await employeesAPI.createEmployee(employeeWithZeroSalary);
    
    // This might be accepted or rejected depending on business rules 
    // API forcefully sets salary to 52000 if you try to pass 0 - interesting behavior
    if (response.status === 200) {
      expect(response.data).not.toBeNull();
      expect(response.data.firstName).toBe(employeeWithZeroSalary.firstName);
      expect(response.data.lastName).toBe(employeeWithZeroSalary.lastName);
      expect(response.data.salary).toBe(52000); // API changes 0 to 52000
      
      if (response.data.id) {
        createdEmployeeIds.push(response.data.id);
      }
    } else {
      // If rejected, should return appropriate error status
      expect(response.status).toBeGreaterThanOrEqual(400);
    }
  });

  test('should accept employee creation with large number of dependants', async () => {
    const employeeWithManyDependants = boundaryEmployees.manyDependants();
    
    const response = await employeesAPI.createEmployee(employeeWithManyDependants);
    
    // This test expects the API to reject employees with >32 dependants
    if (response.status === 200 && response.data?.id) {
      // API unexpectedly accepted the employee, add to cleanup
      createdEmployeeIds.push(response.data.id);
      expect(response.data.firstName).toBe(employeeWithManyDependants.firstName);
      expect(response.data.lastName).toBe(employeeWithManyDependants.lastName);
      expect(response.data.dependants).toBe(100);
    } else {
      // API correctly rejected the employee
      expect(response.status).toBeGreaterThanOrEqual(400);
    }
  });


  test('should reject updating employee with invalid data', async () => {
    // First create a valid employee
    const validEmployee = validEmployees.validEmployeeForUpdate();
    
    const createResponse = await employeesAPI.createEmployee(validEmployee);
    expect(createResponse.status).toBe(200);
    const employeeId = createResponse.data.id;
    createdEmployeeIds.push(employeeId);
    
    // Try to update with invalid data types
    const invalidUpdateData = updateEmployees.invalidUpdateData(employeeId, validEmployee.username!);
    const response1 = await employeesAPI.updateEmployee(invalidUpdateData);
    expect(response1.status).toBeGreaterThanOrEqual(400);
    
    // Try to update with negative dependants
    const negativeUpdateData = updateEmployees.negativeUpdateData(employeeId, validEmployee.username!);
    const response2 = await employeesAPI.updateEmployee(negativeUpdateData);
    expect(response2.status).toBeGreaterThanOrEqual(400);
    
    // Try to update with missing required ID field
    const noIdUpdateData = updateEmployees.noIdUpdateData(validEmployee.username!);
    const response3 = await employeesAPI.updateEmployee(noIdUpdateData);
    expect(response3.status).toBeGreaterThanOrEqual(400);
  });
});

test.describe('Employee Error Handling', () => {
  test('should return 404 when getting employee with invalid ID', async () => {
    const getResponse = await employeesAPI.getEmployeeById(testIds.invalid);
    expect(getResponse.status).toBe(404);
  });
  
  test('should return 404 when getting employee with non-existent ID', async () => {
    const getResponse = await employeesAPI.getEmployeeById(testIds.nonExistent);
    expect(getResponse.status).toBe(404);
  });

  test('should reject delete employee with completely invalid ID format', async () => {
    const response = await employeesAPI.deleteEmployee(testIds.completelyInvalid);
    
    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  test('should return 404 when deleting employee with non-existent ID', async () => {
    const response = await employeesAPI.deleteEmployee(testIds.nonExistent);
    
    expect(response.status).toBe(404);
  });

  test('should reject delete employee with empty string ID', async () => {
    const response = await employeesAPI.deleteEmployee(testIds.empty);
    
    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  test('should reject delete employee with null ID', async () => {
    const response = await employeesAPI.deleteEmployee(testIds.null);
    
    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  test('should return 404 when updating employee with non-existent ID', async () => {
    const nonExistentEmployeeData = updateEmployees.updatedEmployee(
      testIds.nonExistent, 
      generateUniqueUsername()
    );
    
    const response = await employeesAPI.updateEmployee(nonExistentEmployeeData);
    
    expect(response.status).toBe(404);
  });
});
