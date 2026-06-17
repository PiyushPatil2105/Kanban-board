import { test, expect } from "@playwright/test";

test.describe("Kanban Board E2E Tests", () => {

  test.beforeEach(async ({ request }) => {
    // Reset backend tasks to ensure clean slate for each test
    await request.get("http://localhost:5000/api/reset");
  });

  test("User can add, edit, and delete a task", async ({ page }) => {
    await page.goto("/");
    const uniqueTitle = `Task-${Date.now()}`;

    // 1. Create a task
    await page.getByTestId("add-task-btn").click();
    await page.getByTestId("input-title").fill(uniqueTitle);
    await page.getByTestId("input-description").fill("Verify with E2E");
    await page.getByTestId("select-priority").selectOption("High");
    await page.getByTestId("select-category").selectOption("Bug");
    
    // File upload
    const fileChooserPromise = page.waitForEvent("filechooser");
    await page.getByTestId("input-files").click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: "test.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("this is a test file")
    });

    await page.getByTestId("submit-btn").click();
    
    // Wait for modal to close fully
    await expect(page.getByTestId("task-modal")).not.toBeVisible();

    // Verify task is created in To Do column
    const taskCard = page.getByTestId("column-todo").locator(`.task-card:has-text("${uniqueTitle}")`);
    await expect(taskCard).toBeVisible();

    // Verify priority/category badges and attachment scoped inside this task card
    await expect(taskCard.getByText("High")).toBeVisible();
    await expect(taskCard.getByText("Bug")).toBeVisible();
    await expect(taskCard.getByText("📎 test.txt")).toBeVisible();

    // Verify graph is updated: To Do count = 1, Total = 1, Done = 0%
    await expect(page.getByTestId("legend-todo").locator(".legend-value")).toHaveText("1");
    await expect(page.getByTestId("legend-total")).toHaveText("1");
    await expect(page.getByTestId("radial-percent")).toContainText("0%");

    // 2. Edit the task priority and category
    await taskCard.locator('[data-testid^="edit-task-"]').click();
    
    // Wait for modal to open
    await expect(page.getByTestId("task-modal")).toBeVisible();
    
    await page.getByTestId("select-priority").selectOption("Medium");
    await page.getByTestId("select-category").selectOption("Feature");
    await page.getByTestId("submit-btn").click();

    // Wait for modal to close fully
    await expect(page.getByTestId("task-modal")).not.toBeVisible();

    // Verify updated badges on that specific card
    await expect(taskCard.getByText("Medium")).toBeVisible();
    await expect(taskCard.getByText("Feature")).toBeVisible();

    // 3. Delete the task
    page.once("dialog", async (dialog) => {
      expect(dialog.message()).toContain("Are you sure you want to delete this task?");
      await dialog.accept();
    });
    await taskCard.locator('[data-testid^="delete-task-"]').click();

    // Verify task is removed
    await expect(taskCard).not.toBeVisible();
    await expect(page.getByTestId("legend-todo").locator(".legend-value")).toHaveText("0");
    await expect(page.getByTestId("legend-total")).toHaveText("0");
  });

  test("Invalid files show an error message during upload", async ({ page }) => {
    await page.goto("/");

    // Open Modal
    await page.getByTestId("add-task-btn").click();

    // Trigger file chooser and upload unsupported file type
    const fileChooserPromise = page.waitForEvent("filechooser");
    await page.getByTestId("input-files").click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: "movie.mp4",
      mimeType: "video/mp4",
      buffer: Buffer.from("unsupported video")
    });

    // Check error message is displayed
    await expect(page.getByText("Unsupported file format")).toBeVisible();

    // Close Modal
    await page.getByTestId("close-modal").click();
  });

  test("Real-time sync between multiple clients", async ({ browser }) => {
    // Open client 1
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();
    await page1.goto("/");

    // Open client 2
    const context2 = await browser.newContext();
    const page2 = await context2.newPage();
    await page2.goto("/");

    const uniqueTitle = `Sync-Task-${Date.now()}`;

    // Create a task on page1
    await page1.getByTestId("add-task-btn").click();
    await page1.getByTestId("input-title").fill(uniqueTitle);
    await page1.getByTestId("submit-btn").click();

    // Verify task is visible on page1 and page2
    await expect(page1.getByText(uniqueTitle)).toBeVisible();
    await expect(page2.getByText(uniqueTitle)).toBeVisible();

    await context1.close();
    await context2.close();
  });
});
