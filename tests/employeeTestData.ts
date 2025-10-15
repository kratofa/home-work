// Employee Test Data
// All the test data for employee testing lives here

export interface EmployeeData {
  firstName?: string | null;
  lastName?: string | null;
  username?: string;
  dependants?: number | string | null;
  salary?: number | string | null;
  id?: string;
}

/**
 * Generates a unique username by adding a timestamp.
 * This way we won't have conflicts when running tests multiple times.
 */
export function generateUniqueUsername(prefix = 'testuser'): string {
  return `${prefix}_${Date.now()}`;
}

/**
 * Quick helper to create employee data with sensible defaults.
 * You can override any fields you want.
 */
export function createEmployeeData(overrides: Partial<EmployeeData> = {}): EmployeeData {
  return {
    firstName: 'Test',
    lastName: `User_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 1,
    salary: 50000,
    ...overrides
  };
}

/**
 * Valid employee data templates.
 * We use these across different tests to keep things consistent.
 */
export const validEmployees = {
  basicEmployee: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `Andrej_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 2,
    salary: 75000
  }),

  testEmployee: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `User_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 1,
    salary: 50000
  }),

  deleteEmployee: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `Delete_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 0,
    salary: 60000
  }),

  employee1: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `User1_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 1,
    salary: 55000
  }),

  employee2: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `User2_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 3,
    salary: 65000
  }),

  originalEmployee: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `Original_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 2,
    salary: 70000
  }),

  validEmployeeForUpdate: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `Update_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 1,
    salary: 50000
  }),

  firstEmployeeForDuplicate: (username: string): EmployeeData => ({
    firstName: 'Test',
    lastName: `First_${Date.now()}`,
    username: username,
    dependants: 1,
    salary: 50000
  }),

  secondEmployeeForDuplicate: (username: string): EmployeeData => ({
    firstName: 'Test',
    lastName: `Second_${Date.now()}`,
    username: username,
    dependants: 2,
    salary: 55000
  })
};

/**
 * Employee data for testing updates.
 * These include various scenarios for updating employee records.
 */
export const updateEmployees = {
  updatedEmployee: (id: string, originalUsername: string): EmployeeData => ({
    id: id,
    firstName: 'Updated',
    lastName: `Employee_${Date.now()}`,
    username: originalUsername,
    dependants: 3,
    salary: 80000
  }),

  invalidUpdateData: (id: string, originalUsername: string): EmployeeData => ({
    id: id,
    firstName: null, // Invalid - should be string
    lastName: 123 as any, // Invalid - should be string
    username: originalUsername,
    dependants: 'invalid' as any, // Invalid - should be number
    salary: 'not-a-number' as any // Invalid - should be number
  }),

  negativeUpdateData: (id: string, originalUsername: string): EmployeeData => ({
    id: id,
    firstName: 'Test',
    lastName: `Negative_${Date.now()}`,
    username: originalUsername,
    dependants: -5, // Invalid - should be positive
    salary: 60000
  }),

  noIdUpdateData: (originalUsername: string): EmployeeData => ({
    firstName: 'Test',
    lastName: `NoId_${Date.now()}`,
    username: originalUsername,
    dependants: 2,
    salary: 55000
    // Missing ID field
  })
};

/**
 * Invalid employee data for negative testing.
 * These should all fail validation in one way or another.
 */
export const invalidEmployees = {
  missingDependants: (): Partial<EmployeeData> => ({
    firstName: 'Test',
    lastName: `NoDeps_${Date.now()}`,
    username: generateUniqueUsername()
    // Missing dependants field
  }),

  stringNumbers: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `Invalid_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 'invalid-string' as any, // Should be number
    salary: 'not-a-number' as any // Should be number
  }),

  nullValues: (): EmployeeData => ({
    firstName: null,
    lastName: null,
    username: generateUniqueUsername(),
    dependants: 2,
    salary: 50000
  }),

  emptyStrings: (): EmployeeData => ({
    firstName: '',
    lastName: '',
    username: '',
    dependants: 1,
    salary: 45000
  }),

  missingUsername: (): Partial<EmployeeData> => ({
    firstName: 'Test',
    lastName: `NoUsername_${Date.now()}`,
    dependants: 2,
    salary: 50000
    // Missing username field
  })
};

/**
 * Edge cases and boundary values.
 * Testing the limits of what the system should accept or reject.
 */
export const boundaryEmployees = {
  negativeDependants: (): EmployeeData => ({
    firstName: 'Test',
    lastName: `User_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: -1,
    salary: 50000
  }),

  highSalary: (): EmployeeData => ({
    firstName: 'High',
    lastName: `Earner_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 0,
    salary: 999999999
  }),

  zeroSalary: (): EmployeeData => ({
    firstName: 'Zero',
    lastName: `Salary_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 0,
    salary: 0
  }),

  manyDependants: (): EmployeeData => ({
    firstName: 'Many',
    lastName: `Dependants_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 100,
    salary: 60000
  }),

  minDependants: (): EmployeeData => ({
    firstName: 'Minimum',
    lastName: `Dependants_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 0,
    salary: 52000
  }),

  maxDependants: (): EmployeeData => ({
    firstName: 'Maximum',
    lastName: `Dependants_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 32,
    salary: 52000
  }),

  maxNameLength: (): EmployeeData => {
    const timestamp = Date.now().toString();
    return {
      firstName: 'A'.repeat(50 - timestamp.length - 1) + '_' + timestamp,
      lastName: 'B'.repeat(50 - timestamp.length - 1) + '_' + timestamp,
      username: generateUniqueUsername(),
      dependants: 1,
      salary: 52000
    };
  },

  tooLongName: (): EmployeeData => {
    const timestamp = Date.now().toString();
    return {
      firstName: 'A'.repeat(51 - timestamp.length - 1) + '_' + timestamp,
      lastName: 'B'.repeat(51 - timestamp.length - 1) + '_' + timestamp,
      username: generateUniqueUsername(),
      dependants: 1,
      salary: 52000
    };
  },

  overMaxDependants: (): EmployeeData => ({
    firstName: 'Over',
    lastName: `Maximum_${Date.now()}`,
    username: generateUniqueUsername(),
    dependants: 33,
    salary: 52000
  })
};

/**
 * Various test IDs for different scenarios.
 * Handy when you need invalid or non-existent IDs.
 */
export const testIds = {
  invalid: 'invalid-employee-id-12345',
  nonExistent: '99999999-9999-9999-9999-999999999999',
  completelyInvalid: 'completely-invalid-id-format',
  empty: '',
  null: 'null'
};
