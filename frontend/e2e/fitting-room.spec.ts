import { expect, test } from "@playwright/test";

test.describe("ATELIER V — Virtual Fitting Room & E-Commerce E2E", () => {
  test("customer browses collection, opens fitting room, switches outfits, and adds to cart", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("ATELIER V").first()).toBeVisible();

    // Navigate to product listing and filter
    await page.goto("/products?gender=women");
    await expect(page.getByText("Rosewood Mulberry Silk Midi Dress")).toBeVisible();

    // Open live fitting room directly for a garment
    await page.goto("/fitting-room?product=1");
    await expect(page.getByRole("button", { name: /Start Live Camera/i })).toBeVisible();

    // Switch garment in bottom carousel
    await page.getByText("Charcoal Tailored Wool Blazer").click();
    await expect(page.getByRole("heading", { name: "Charcoal Tailored Wool Blazer" })).toBeVisible();

    // Add selected outfit to cart
    await page.getByRole("button", { name: /Add to Cart/i }).click();
    await expect(page.getByText(/Shopping Bag/i)).toBeVisible();
  });
});

