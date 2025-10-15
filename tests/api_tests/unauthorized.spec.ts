import { test, expect } from '@playwright/test';
import { validEmployees } from '../employeeTestData';

const apiUrl = `${process.env.BASE_URL}/Prod/api/Employees`;
const authToken = process.env.AUTH_TOKEN!;

test.describe('Unauthorized Access Tests', () => {
  
  test('cannot get all employees without token', async ({ request }) => {
    const response = await request.get(apiUrl);
    
    expect(response.status()).toBeGreaterThanOrEqual(401);
  });

  test('cannot get employee by id without token', async ({ request }) => {
    // Create a test employee first
    const employee = validEmployees.basicEmployee();
    const createResponse = await request.post(apiUrl, {
      headers: { 
        'Authorization': authToken,
        'Content-Type': 'application/json' 
      },
      data: employee,
    });
    const employeeId = (await createResponse.json()).id;
    
    // Try to get it without token
    const response = await request.get(`${apiUrl}/${employeeId}`);
    expect(response.status()).toBeGreaterThanOrEqual(401);
    
    // Cleanup
    await request.delete(`${apiUrl}/${employeeId}`, {
      headers: { 'Authorization': authToken },
    });
  });

  test('cannot create employee without token', async ({ request }) => {
    const employee = validEmployees.testEmployee();
    const response = await request.post(apiUrl, {
      headers: { 'Content-Type': 'application/json' },
      data: employee,
    });
    
    expect(response.status()).toBeGreaterThanOrEqual(401);
  });

  test('cannot update employee without token', async ({ request }) => {
    // Create a test employee first
    const employee = validEmployees.employee1();
    const createResponse = await request.post(apiUrl, {
      headers: { 
        'Authorization': authToken,
        'Content-Type': 'application/json' 
      },
      data: employee,
    });
    const employeeId = (await createResponse.json()).id;
    
    // Try to update it without token
    const response = await request.put(apiUrl, {
      headers: { 'Content-Type': 'application/json' },
      data: {
        id: employeeId,
        firstName: 'Test',
        lastName: 'User',
        username: employee.username,
        dependants: 1,
        salary: 50000,
      },
    });
    expect(response.status()).toBeGreaterThanOrEqual(401);
    
    // Cleanup
    await request.delete(`${apiUrl}/${employeeId}`, {
      headers: { 'Authorization': authToken },
    });
  });

  test('cannot delete employee without token', async ({ request }) => {
    // Create a test employee first
    const employee = validEmployees.deleteEmployee();
    const createResponse = await request.post(apiUrl, {
      headers: { 
        'Authorization': authToken,
        'Content-Type': 'application/json' 
      },
      data: employee,
    });
    const employeeId = (await createResponse.json()).id;
    
    // Try to delete it without token
    const response = await request.delete(`${apiUrl}/${employeeId}`);
    expect(response.status()).toBeGreaterThanOrEqual(401);
    
    // Cleanup with proper auth
    await request.delete(`${apiUrl}/${employeeId}`, {
      headers: { 'Authorization': authToken },
    });
  });
});

test.describe('Invalid Token Tests', () => {
  
  test('cannot get employees with wrong token', async ({ request }) => {
    const response = await request.get(apiUrl, {
      headers: { 'Authorization': 'WrongToken' },
    });
    
    expect(response.status()).toBeGreaterThanOrEqual(401);
  });

  test('cannot create employee with wrong token', async ({ request }) => {
    const employee = validEmployees.employee2();
    const response = await request.post(apiUrl, {
      headers: {
        'Authorization': 'WrongToken',
        'Content-Type': 'application/json',
      },
      data: employee,
    });
    
    expect(response.status()).toBeGreaterThanOrEqual(401);
  });

  test('cannot update employee with wrong token', async ({ request }) => {
    // Create a test employee first
    const employee = validEmployees.originalEmployee();
    const createResponse = await request.post(apiUrl, {
      headers: { 
        'Authorization': authToken,
        'Content-Type': 'application/json' 
      },
      data: employee,
    });
    const employeeId = (await createResponse.json()).id;
    
    // Try to update with wrong token
    const response = await request.put(apiUrl, {
      headers: {
        'Authorization': 'WrongToken',
        'Content-Type': 'application/json',
      },
      data: {
        id: employeeId,
        firstName: 'Test',
        lastName: 'User',
        username: employee.username,
        dependants: 1,
        salary: 60000,
      },
    });
    expect(response.status()).toBeGreaterThanOrEqual(401);
    
    // Cleanup
    await request.delete(`${apiUrl}/${employeeId}`, {
      headers: { 'Authorization': authToken },
    });
  });

  test('cannot delete employee with wrong token', async ({ request }) => {
    // Create a test employee first
    const employee = validEmployees.validEmployeeForUpdate();
    const createResponse = await request.post(apiUrl, {
      headers: { 
        'Authorization': authToken,
        'Content-Type': 'application/json' 
      },
      data: employee,
    });
    const employeeId = (await createResponse.json()).id;
    
    // Try to delete with wrong token
    const response = await request.delete(`${apiUrl}/${employeeId}`, {
      headers: { 'Authorization': 'WrongToken' },
    });
    expect(response.status()).toBeGreaterThanOrEqual(401);
    
    // Cleanup with proper auth
    await request.delete(`${apiUrl}/${employeeId}`, {
      headers: { 'Authorization': authToken },
    });
  });
});

test.describe('Edge Cases', () => {
  
  test('empty token should fail', async ({ request }) => {
    const employee = validEmployees.testEmployee();
    const response = await request.post(apiUrl, {
      headers: {
        'Authorization': '',
        'Content-Type': 'application/json',
      },
      data: employee,
    });
    
    expect(response.status()).toBeGreaterThanOrEqual(401);
  });

  test('should not leak employee data when unauthorized', async ({ request }) => {
    // Create a test employee first
    const employee = validEmployees.basicEmployee();
    const createResponse = await request.post(apiUrl, {
      headers: { 
        'Authorization': authToken,
        'Content-Type': 'application/json' 
      },
      data: employee,
    });
    const employeeId = (await createResponse.json()).id;
    
    // Try to get it without auth
    const response = await request.get(`${apiUrl}/${employeeId}`);
    expect(response.status()).toBeGreaterThanOrEqual(401);
    
    const body = await response.text();
    if (body) {
      const data = JSON.parse(body);
      expect(data?.salary).toBeUndefined();
    }
    
    // Cleanup
    await request.delete(`${apiUrl}/${employeeId}`, {
      headers: { 'Authorization': authToken },
    });
  });
});

