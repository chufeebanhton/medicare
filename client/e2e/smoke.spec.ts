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
      name: "Đăng nhập",
    })
  ).toHaveAttribute("href", "/auth.html");

  // Kiểm tra không có lỗi JavaScript runtime
  expect(pageErrors).toEqual([]);
});

test("Submit login credentials without exposing registration", async ({ page }) => {
  await page.route("**/api/v1/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: "success",
        data: { id: "pat-001" },
      }),
    });
  });

  await page.goto("/auth.html");

  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await expect(page.getByText("Đăng ký")).toHaveCount(0);
  await page.getByTestId("login-identifier-input").fill("0901234567");
  await page.getByTestId("login-password-input").fill("secret");

  const requestPromise = page.waitForRequest((request) =>
    request.url().endsWith("/api/v1/auth/login"),
  );
  await page.getByTestId("login-submit-btn").click();

  const request = await requestPromise;
  expect(request.postDataJSON()).toEqual({
    phone: "0901234567",
    password: "secret",
  });
  await expect(page.getByRole("status")).toHaveText("Đăng nhập thành công.");
});