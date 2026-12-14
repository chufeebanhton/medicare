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
  ).toHaveAttribute("href", "/auth.html");

  // Kiểm tra không có lỗi JavaScript runtime
  expect(pageErrors).toEqual([]);
});

test("Login sends phone credentials and redirects to doctors", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/v1/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: "success",
        message: "Login successful",
        data: { id: "pat-001" },
      }),
    });
  });

  await page.goto("/auth.html");
  await page.getByRole("button", { name: "Đã có tài khoản? Đăng nhập" }).click();
  await page.locator("#phone").fill("0901234567");
  await page.locator("#password").fill("secret123");

  const requestPromise = page.waitForRequest((request) =>
    request.url().endsWith("/api/v1/auth/login"),
  );
  await page.locator("#auth-form button[type='submit']").click();

  const request = await requestPromise;
  expect(request.postDataJSON()).toEqual({
    phone: "0901234567",
    password: "secret123",
  });
  await expect(page).toHaveURL(/\/doctor\.html$/);
});