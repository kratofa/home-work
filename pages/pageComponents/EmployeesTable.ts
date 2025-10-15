import { Page, Locator, expect } from '@playwright/test';

export interface EmployeeVerificationData {
    firstName?: string | null;
    lastName?: string | null;
    dependants?: string | null;
    salary?: string | null;
    grossPay?: string | null;
    benefitCost?: string | null;
    netPay?: string | null;
}

export class EmployeeRow {
    readonly page: Page;
    readonly table: EmployeesTable;
    readonly rowIndex: number;
    readonly row: Locator;

    constructor(page: Page, table: EmployeesTable, rowIndex: number) {
        this.page = page;
        this.table = table;
        this.rowIndex = rowIndex;
        this.row = table.tableRows.nth(rowIndex);
    }

    async getUuid(): Promise<string | null> {
        return await this.row.locator('td').first().textContent();
    }

    async getEmployeeData() {
        const firstName = await this.row.locator('td').nth(1).textContent();
        const lastName = await this.row.locator('td').nth(2).textContent();
        const dependants = await this.row.locator('td').nth(3).textContent();
        
        // get pay columns if they're there
        const cells = await this.row.locator('td').count();
        
        let salary = null;
        if (cells > 4) {
            salary = await this.row.locator('td').nth(4).textContent();
        }
        
        let grossPay = null;
        if (cells > 5) {
            grossPay = await this.row.locator('td').nth(5).textContent();
        }
        
        let benefitCost = null;
        if (cells > 6) {
            benefitCost = await this.row.locator('td').nth(6).textContent();
        }
        
        let netPay = null;
        if (cells > 7) {
            netPay = await this.row.locator('td').nth(7).textContent();
        }
        
        return { firstName, lastName, dependants, salary, grossPay, benefitCost, netPay };
    }

    async verifyEmployeeData(expectedData: EmployeeVerificationData) {
        const actualData = await this.getEmployeeData();
        
        if (expectedData.firstName !== undefined) {
            expect(actualData.firstName).toBe(expectedData.firstName);
        }
        if (expectedData.lastName !== undefined) {
            expect(actualData.lastName).toBe(expectedData.lastName);
        }
        if (expectedData.dependants !== undefined) {
            expect(actualData.dependants).toBe(expectedData.dependants);
        }
        if (expectedData.salary !== undefined) {
            expect(actualData.salary).toBe(expectedData.salary);
        }
        if (expectedData.grossPay !== undefined) {
            expect(actualData.grossPay).toBe(expectedData.grossPay);
        }
        if (expectedData.benefitCost !== undefined) {
            expect(actualData.benefitCost).toBe(expectedData.benefitCost);
        }
        if (expectedData.netPay !== undefined) {
            expect(actualData.netPay).toBe(expectedData.netPay);
        }
    }

    async clickEdit() {
        await this.row.locator('.fa-edit').click();
    }

    async clickDelete() {
        await this.row.locator('.fa-times').click();
    }

    async isVisible(): Promise<boolean> {
        return await this.row.isVisible();
    }
}

export class EmployeesTable {
    readonly page: Page;
    readonly table: Locator;
    readonly tableHeader: Locator;
    readonly tableRows: Locator;
    readonly firstTableRow: Locator;

    constructor(page: Page) {
        this.page = page;
        
        this.table = this.page.getByTestId('employeesTable');
        this.tableHeader = this.table.locator('thead');
        this.tableRows = this.table.locator('tbody tr');
        this.firstTableRow = this.table.locator('tbody tr').first();
    }

    async getRowCount() {
        return await this.tableRows.count();
    }

    async getRowByIndex(rowIndex: number): Promise<EmployeeRow> {
        return new EmployeeRow(this.page, this, rowIndex);
    }

    async findRowByUuid(uuid: string): Promise<EmployeeRow | null> {
        const rowCount = await this.getRowCount();
        
        // loop through all rows to find the matching UUID
        for (let i = 0; i < rowCount; i++) {
            const employeeRow = new EmployeeRow(this.page, this, i);
            const rowUuid = await employeeRow.getUuid();
            
            if (rowUuid?.trim() === uuid.trim()) {
                return employeeRow;
            }
        }
        
        return null;
    }

    async findRowByLastName(lastName: string): Promise<EmployeeRow | null> {
        const rowCount = await this.getRowCount();
        
        // loop through all rows to find the matching last name
        for (let i = 0; i < rowCount; i++) {
            const employeeRow = new EmployeeRow(this.page, this, i);
            const data = await employeeRow.getEmployeeData();
            
            if (data.lastName?.trim() === lastName.trim()) {
                return employeeRow;
            }
        }
        
        return null;
    }

}

