import { test, expect } from '@playwright/test';

const ADMIN_ID = process.env.E2E_ADMIN_ID || 'BCS-ADMIN-001';
const ADMIN_PASS = process.env.E2E_ADMIN_PASS || 'ChangeMe@12345';

test.describe('Bharti Crop Science Portal E2E', () => {
  test('redirects unauthenticated users to login and rejects invalid credentials', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);

    await page.fill('#identifier', 'INVALID-USER');
    await page.fill('#password', 'wrongpass');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByText(/Invalid credentials/i)).toBeVisible();
  });

  test('full admin -> employee -> admin workflow (employee creation, attendance approval, order, collection)', async ({
    page,
  }) => {
    const suffix = Date.now().toString().slice(-6);
    const empId = `BCS-E2E-${suffix}`;
    const empName = `E2E Tester ${suffix}`;
    const empPass = 'TestPass@123';
    const customerName = `Kisan E2E Agro ${suffix}`;

    // 1. Admin login
    await page.goto('/login');
    await page.fill('#identifier', ADMIN_ID);
    await page.fill('#password', ADMIN_PASS);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole('heading', { name: 'Admin Overview' })).toBeVisible();

    // 2. Admin creates an employee
    await page.getByRole('link', { name: 'Employees' }).click();
    await expect(page).toHaveURL(/\/admin\/employees/);
    await page.getByRole('button', { name: /Add Employee/i }).click();

    const modal = page.locator('form').filter({ hasText: 'Employee ID *' });
    await modal.getByPlaceholder('e.g. BCS-EMP-001').fill(empId);
    // Full Name is the 2nd text input in the modal
    await modal.locator('input[type="text"]').nth(1).fill(empName);
    await modal.locator('input[type="password"]').fill(empPass);
    await modal.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Employee created successfully.')).toBeVisible();
    await expect(page.getByText(empId)).toBeVisible();

    // 3. Sign out Admin
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    // 4. Employee login
    await page.fill('#identifier', empId);
    await page.fill('#password', empPass);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/employee/);
    await expect(page.getByText(new RegExp(`Welcome, ${empName}`))).toBeVisible();

    // 5. Employee marks attendance Present -> Pending Approval
    await page.getByRole('navigation').getByRole('link', { name: 'Attendance' }).click();
    await expect(page).toHaveURL(/\/employee\/attendance/);
    await expect(page.getByText('Not Marked')).toBeVisible();
    await page.getByRole('button', { name: /Mark Present/i }).click();
    await expect(page.getByText(/Attendance marked as PRESENT/i)).toBeVisible();
    await expect(page.getByText('Pending Approval').first()).toBeVisible();

    // 6. Employee creates a multi-product Order
    await page.getByRole('navigation').getByRole('link', { name: 'My Orders' }).click();
    await expect(page).toHaveURL(/\/employee\/orders/);
    const orderForm = page.locator('form');
    await orderForm.locator('input[type="text"]').first().fill(customerName);
    await orderForm.getByPlaceholder('e.g. BioGrow 500ml').fill('BioGrow 500ml');
    await orderForm.locator('input[type="number"]').nth(1).fill('250');
    await page.getByRole('button', { name: /Submit Order/i }).click();
    await expect(page.getByText('Order submitted successfully.')).toBeVisible();
    await expect(page.getByText(customerName).first()).toBeVisible();

    // 7. Employee records a Collection
    await page.getByRole('navigation').getByRole('link', { name: 'My Collections' }).click();
    await expect(page).toHaveURL(/\/employee\/collections/);
    const colForm = page.locator('form');
    await colForm.locator('input[type="text"]').first().fill(customerName);
    await colForm.locator('input[type="number"]').first().fill('500');
    await page.getByRole('button', { name: /Save Collection/i }).click();
    await expect(page.getByText('Collection entry recorded.')).toBeVisible();
    await expect(page.getByText(customerName).first()).toBeVisible();

    // 8. Employee signs out, Admin signs back in and approves attendance
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await page.fill('#identifier', ADMIN_ID);
    await page.fill('#password', ADMIN_PASS);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/admin/);

    await page.getByRole('link', { name: 'Attendance' }).click();
    const empRow = page.locator('tr', { hasText: empId }).first();
    await expect(empRow).toBeVisible();
    await empRow.getByRole('button', { name: 'Approve' }).click();
    await expect(page.getByText(/Attendance approved/i)).toBeVisible();

    // 9. Verify order appears in Admin Orders Register
    await page.getByRole('link', { name: 'Orders' }).click();
    await expect(page.getByText(customerName).first()).toBeVisible();
  });
});
