import { Page, Locator } from '@playwright/test';

export class DeleteEmployeeModal {
    readonly page: Page;
    readonly modal: Locator;
    readonly modalTitle: Locator;
    readonly closeButton: Locator;
    readonly deleteIdInput: Locator;
    readonly deleteFirstNameSpan: Locator;
    readonly deleteLastNameSpan: Locator;
    readonly deleteButton: Locator;
    readonly cancelButton: Locator;

    constructor(page: Page) {
        this.page = page;
        
        this.modal = this.page.getByTestId('deleteModal');
        this.modalTitle = this.modal.locator('h5.modal-title');
        this.closeButton = this.modal.locator('button.close');
        this.deleteIdInput = this.page.getByTestId('deleteId');
        this.deleteFirstNameSpan = this.page.getByTestId('deleteFirstName');
        this.deleteLastNameSpan = this.page.getByTestId('deleteLastName');
        this.deleteButton = this.page.getByTestId('deleteEmployee');
        this.cancelButton = this.modal.locator('button[data-dismiss="modal"]').filter({ hasText: 'Cancel' });
    }

    async confirmDelete() {
        await this.deleteButton.click();
    }
}

