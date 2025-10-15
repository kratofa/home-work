import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderNavigation } from './pageComponents/HeaderNavigation';
import { EmployeeModal } from './pageComponents/EmployeeModal';
import { DeleteEmployeeModal } from './pageComponents/DeleteEmployeeModal';
import { EmployeesTable } from './pageComponents/EmployeesTable';

export class BenefitsPage extends BasePage {
    readonly header: HeaderNavigation;
    readonly employeeModal: EmployeeModal;
    readonly deleteModal: DeleteEmployeeModal;
    readonly employeesTable: EmployeesTable;
    readonly addEmployeeButton: Locator;
    protected readonly pageUrl: string;

    constructor(page: Page) {
        super(page)
        this.pageUrl = '/Prod/Benefits';
        this.expectedPathname = '/Prod/Benefits';
        
        // initialize all page components
        this.header = new HeaderNavigation(page);
        this.employeeModal = new EmployeeModal(page);
        this.deleteModal = new DeleteEmployeeModal(page);
        this.employeesTable = new EmployeesTable(page);
        
        this.addEmployeeButton = this.page.getByTestId('add');

        this.addImportant("Navigation Bar", this.header.navbar);
        this.addImportant("Logout Link", this.header.logoutLink);
        this.addImportant("Employees Table", this.employeesTable.table);
        this.addImportant("First Table Row", this.employeesTable.firstTableRow);
        this.addImportant("Add Employee Button", this.addEmployeeButton);
    }
}