import { test, expect } from "@playwright/test";

const authSlug = "auth.html";

test.describe("register mode on the auth page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/${authSlug}`);

    await expect(page).toHaveTitle("Đăng nhập / Đăng ký | Medicare");
  });

  test("show register layout", async ({ page }) => {
    await expect(
      page.getByRole("button", {
        name: "Đã có tài khoản? Đăng nhập",
        exact: true,
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Đã có tài khoản bệnh nhân? Đăng nhập ngay",
        exact: true,
      }),
    ).toBeVisible();

    await expect(page.locator("#auth-form input:visible")).toHaveCount(10);

    await expect(page.locator("#auth-form button:visible")).toHaveCount(3);
  });

  // test("minimum register password length (8)", async ({ page }) => {
  //   await page.locator("#full-name").fill("a random name");

  //   await page.locator("#password").fill("1".repeat(8));

  //   await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();

  //   await expect(page.locator("#password")).toBeFocused();

  //   await expect(page.locator("#form-message")).toBeEmpty();
  // });
});

test.describe("login mode on the auth page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/${authSlug}`);

    await expect(page).toHaveTitle("Đăng nhập / Đăng ký | Medicare");

    await page.locator("#login-tab").click();
  });

  test("show login layout", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Đăng nhập",
    );

    await expect(page.locator("#auth-form input:visible")).toHaveCount(2);

    await expect(page.locator("#auth-form button:visible")).toHaveCount(1);

    await expect(page.locator("#full-name")).toBeHidden();

    await expect(
      page.getByRole("button", {
        name: "Đã có tài khoản bệnh nhân? Đăng nhập ngay",
        exact: true,
      }),
    ).toBeHidden();

    await expect(
      page.getByRole("button", { name: "Đăng nhập", exact: true }),
    ).toHaveText("Đăng nhập");
  });

  test("valid submit shows the not-connected message", async ({ page }) => {
    await page.locator("#phone").fill("0935555542");
    await page.locator("#password").fill("Nhamnhi123");

    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();

    await expect(page.locator("#form-message")).toHaveText(
      "Chức năng đăng nhập chưa được kết nối.",
    );
  });

  test("empty phone/email is blocked by the browser", async ({ page }) => {
    await page.locator("#password").fill("Nhamnhi123");

    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();

    await expect(page.locator("#phone")).toBeFocused();

    await expect(page.locator("#form-message")).toBeEmpty();
  });

  test("empty password is blocked by the browser", async ({ page }) => {
    await page.locator("#phone").fill("0935555542");

    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();

    await expect(page.locator("#password")).toBeFocused();

    await expect(page.locator("#form-message")).toBeEmpty();
  });

  // test("minimum login password length (8)", async ({ page }) => {
  //   await page.locator("#password").fill("1".repeat(7));

  //   await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();

  //   await expect(page.locator("#password")).toBeFocused();

  //   await expect(page.locator("#form-message")).toBeEmpty();
  // });
});
