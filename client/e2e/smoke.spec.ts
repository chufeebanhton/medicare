import { expect, test } from "@playwright/test";

test("Load Medicare app without runtime errors", async ({ page }) => {
  const pageErrors: Error[] = [];

  page.on("pageerror", (err) => pageErrors.push(err));

  await page.goto("/");

  await expect(page).toHaveTitle("Medicare");

  // Kiểm tra nội dung trang chủ
  await expect(
    page.getByRole("heading", {
      name: "Chăm sóc sức khỏe dễ dàng hơn",
    })
  ).toBeVisible();

  // Kiểm tra liên kết đăng nhập
  await expect(
    page.getByRole("link", {
      name: "Đăng nhập / Đăng ký",
    })
  ).toHaveAttribute("href", "/login.html");

  // Kiểm tra không có lỗi JavaScript runtime
  expect(pageErrors).toEqual([]);
});