import { Page, Locator } from '@playwright/test';

export class EmployeeModal {
    readonly page: Page;
    readonly modal: Locator;
    readonly modalTitle: Locator;
    readonly closeButton: Locator;
    readonly idInput: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly dependantsInput: Locator;
    readonly addButton: Locator;
    readonly updateButton: Locator;
    readonly cancelButton: Locator;

    constructor(page: Page) {
        this.page = page;
        
        this.modal = this.page.getByTestId('employeeModal');
        this.modalTitle = this.modal.locator('h5.modal-title');
        this.closeButton = this.modal.locator('button.close');
        this.idInput = this.page.getByTestId('id');
        this.firstNameInput = this.page.getByTestId('firstName');
        this.lastNameInput = this.page.getByTestId('lastName');
        this.dependantsInput = this.page.getByTestId('dependants');
        this.addButton = this.page.getByTestId('addEmployee');
        this.updateButton = this.page.getByTestId('updateEmployee');
        this.cancelButton = this.modal.locator('button[data-dismiss="modal"]').filter({ hasText: 'Cancel' });
    }

    async addNewEmployee(firstName: string, lastName: string, dependants: string) {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.dependantsInput.fill(dependants);
        await this.addButton.click();
    }

    async updateEmployee(firstName: string, lastName: string, dependants: string) {
        // update all fields then click update
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.dependantsInput.fill(dependants);
        await this.updateButton.click();
    }
}

