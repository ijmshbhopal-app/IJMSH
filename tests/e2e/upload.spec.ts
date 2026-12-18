import { test, expect } from "@playwright/test";

test("Submit Article flow submits valid PDF for a volume and shows pending message", async ({
  page,
}) => {
  await page.route("**/api/articles", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          id: "mock-article-uuid-1234",
          issueSlug: "vol-1-issue-2",
        }),
      });
      return;
    }
    await route.continue();
  });

  await page.goto("/submit/");

  await expect(page.getByRole("heading", { name: "Submit an Article" })).toBeVisible();

  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles({
    name: "manuscript.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF"),
  });

  await expect(page.getByText("manuscript.pdf")).toBeVisible();

  await page.getByLabel(/Target Volume & Issue/i).selectOption("vol-1-issue-2");
  await page.getByLabel(/Article Title \(English\)/i).fill("Rural Infrastructure in Bhopal");
  await page.getByLabel(/Author Name\(s\)/i).fill("Aarav Patel");
  await page.getByLabel(/Corresponding Email/i).fill("aarav@example.com");
  await page.getByLabel(/Institutional Affiliation/i).fill("Barkatullah University, Bhopal");
  await page.getByLabel(/Discipline/i).fill("Economics");
  await page
    .getByLabel(/Abstract/i)
    .fill("This paper examines rural road and digital infrastructure across Bhopal district.");
  await page.getByLabel(/Keywords/i).fill("bhopal, economics, rural development");
  await page.getByLabel(/I confirm this manuscript is original work/i).check();

  await page.getByRole("button", { name: /Submit Article for Review/i }).click();

  await expect(
    page.getByText(
      "Thanks! Your article is pending editorial review and will appear in the selected issue volume once approved."
    )
  ).toBeVisible();
});
