import { expect, test, type Page } from "@playwright/test";

const fillRegistrationForm = async (
  page: Page,
  options: { phoneNumber?: string; confirmPassword?: string; acceptTerms?: boolean } = {},
): Promise<void> => {
  await page.locator("#full-name").fill("Nguyen Van A");
  await page.locator("#phone").fill(options.phoneNumber ?? "0901234567");
  await page.locator("#email").fill("patient@example.com");
  await page.locator("#password").fill("secret123");
  await page.locator("#confirm-password").fill(options.confirmPassword ?? "secret123");
  await page.locator("#birth-date").evaluate((element) => {
    (element as HTMLInputElement).value = "15/01/2000";
  });
  await page.locator("#birth-date-value").evaluate((element) => {
    (element as HTMLInputElement).value = "2000-01-15";
  });
  await page.locator('input[name="gender"][value="FEMALE"]').check();

  if (options.acceptTerms ?? true) {
    await page.locator("#terms-agreement").check();
  }
};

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

test("Registration form uses the expected profile fields and validation", async ({ page }) => {
  await page.goto("/auth.html");

  const phoneInput = page.locator("#phone");
  await expect(phoneInput).toHaveAttribute("name", "phoneNumber");
  await expect(phoneInput).toHaveAttribute("pattern", "0[0-9]{9}");
  expect(
    await page.locator("#email").evaluate((element) => (element as HTMLInputElement).required)
  ).toBe(true);
  await expect(page.locator("#birth-date-value")).toHaveAttribute("name", "dateOfBirth");
  await expect(page.locator('input[name="gender"][value="OTHER"]')).toBeAttached();
  await expect(page.getByText("Khác", { exact: true })).toBeVisible();

  await phoneInput.fill("1234567890");
  expect(
    await phoneInput.evaluate((element) => (element as HTMLInputElement).checkValidity())
  ).toBe(false);

  await phoneInput.fill("0901234567");
  expect(
    await phoneInput.evaluate((element) => (element as HTMLInputElement).checkValidity())
  ).toBe(true);

  await page.locator("#login-tab").click();
  await expect(phoneInput).toHaveAttribute("type", "email");
  await expect(phoneInput).toHaveAttribute("name", "email");
  await expect(phoneInput).not.toHaveAttribute("pattern");
  await expect(page.locator("#phone-label-text")).toHaveText("Email");
  await phoneInput.fill("patient@example.com");
  expect(
    await phoneInput.evaluate((element) => (element as HTMLInputElement).checkValidity())
  ).toBe(true);
});

test("Registration validation displays the designed errors and focuses the first invalid field", async ({ page }) => {
  await page.goto("/auth.html");
  await fillRegistrationForm(page, {
    phoneNumber: "123",
    confirmPassword: "different",
    acceptTerms: false,
  });

  await page.locator('#auth-form button[type="submit"]').click();

  const dialog = page.getByRole("dialog", { name: "Đăng ký không thành công" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Số điện thoại không đúng định dạng (cần 10 chữ số).")).toBeVisible();
  await expect(dialog.getByText("Mật khẩu xác nhận chưa khớp với mật khẩu đã nhập.")).toBeVisible();
  await expect(dialog.getByText("Vui lòng đồng ý với Điều khoản sử dụng.")).toBeVisible();

  await dialog.getByRole("button", { name: "Kiểm tra thông tin" }).click();
  await expect(dialog).toBeHidden();
  expect(
    await page.locator("#phone").evaluate((element) => element === document.activeElement)
  ).toBe(true);
});

test("Registration sends the server contract and reports success", async ({ page }) => {
  let submittedBody: unknown;
  await page.route("**/api/v1/auth/register", async (route) => {
    submittedBody = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        status: "success",
        message: "Registration successful",
        data: {
          id: 1,
          fullName: "Nguyen Van A",
          email: "patient@example.com",
          phoneNumber: "0901234567",
          gender: "FEMALE",
          dateOfBirth: "2000-01-15",
        },
      }),
    });
  });

  await page.goto("/auth.html");
  await fillRegistrationForm(page);
  await page.locator('#auth-form button[type="submit"]').click();

  await page.waitForURL("**/auth.html?mode=login&registered=1");
  await expect(page.locator("#page-title")).toHaveText("Đăng nhập");
  await expect(page.locator("#form-message")).toHaveText(
    "Đăng ký thành công. Vui lòng đăng nhập.",
  );
  expect(submittedBody).toEqual({
    fullName: "Nguyen Van A",
    email: "patient@example.com",
    password: "secret123",
    phoneNumber: "0901234567",
    gender: "FEMALE",
    dateOfBirth: "2000-01-15",
  });
});

test("Registration API conflicts use the designed error dialog", async ({ page }) => {
  await page.route("**/api/v1/auth/register", async (route) => {
    await route.fulfill({
      status: 409,
      contentType: "application/json",
      body: JSON.stringify({
        status: "error",
        message: "Phone number already exists",
      }),
    });
  });

  await page.goto("/auth.html");
  await fillRegistrationForm(page);
  await page.locator('#auth-form button[type="submit"]').click();

  const dialog = page.getByRole("dialog", { name: "Đăng ký không thành công" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Số điện thoại đã được sử dụng.")).toBeVisible();
  await dialog.getByRole("button", { name: "Đóng" }).click();
  await expect(dialog).toBeHidden();
});

test("Login sends credentials, stores the access token, and navigates to doctor selection", async ({ page }) => {
  let submittedBody: unknown;
  await page.route("**/api/v1/auth/login", async (route) => {
    submittedBody = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: "success",
        message: "Login successful",
        data: {
          user: {
            id: 1,
            fullName: "Nguyen Van A",
            email: "patient@example.com",
          },
          accessToken: "test-token-for-login",
        },
      }),
    });
  });

  await page.goto("/auth.html");
  await page.locator("#login-tab").click();
  await page.locator("#phone").fill("patient@example.com");
  await page.locator("#password").fill("secret123");
  await page.locator('#auth-form button[type="submit"]').click();

  await page.waitForURL("**/selectDoctor.html");
  await expect(page.getByRole("heading", { name: "Chọn bác sĩ" })).toBeVisible();
  expect(submittedBody).toEqual({
    email: "patient@example.com",
    password: "secret123",
  });
  expect(await page.evaluate(() => sessionStorage.getItem("medicare.accessToken"))).toBe(
    "test-token-for-login",
  );
});

test("Login displays the API error for invalid credentials", async ({ page }) => {
  let submittedBody: unknown;
  await page.route("**/api/v1/auth/login", async (route) => {
    submittedBody = route.request().postDataJSON();
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({
        status: "error",
        message: "Invalid email or password",
      }),
    });
  });

  await page.goto("/auth.html");
  await page.locator("#login-tab").click();
  await page.locator("#phone").fill("patient@example.com");
  await page.locator("#password").fill("wrong-password");
  await page.locator('#auth-form button[type="submit"]').click();

  await expect(page.locator("#form-message")).toHaveText("Email hoặc mật khẩu không chính xác.");
  await expect(page.locator("#auth-error-modal")).toBeHidden();
  expect(submittedBody).toEqual({
    email: "patient@example.com",
    password: "wrong-password",
  });
  expect(await page.evaluate(() => sessionStorage.getItem("medicare.accessToken"))).toBeNull();
});

test("Authenticated users are redirected away from the auth page", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("medicare.accessToken", "active-session-token");
  });

  await page.goto("/auth.html?mode=login");

  await page.waitForURL("**/selectDoctor.html");
  await expect(page.getByRole("heading", { name: "Chọn bác sĩ" })).toBeVisible();
});

test("Browser back does not restore the auth page while the session exists", async ({ page }) => {
  await page.goto("/auth.html?mode=login");
  await page.evaluate(() => {
    sessionStorage.setItem("medicare.accessToken", "active-session-token");
  });
  await page.goto("/selectDoctor.html");

  await page.goBack();

  await page.waitForURL("**/selectDoctor.html");
  await expect(page.getByRole("heading", { name: "Chọn bác sĩ" })).toBeVisible();
});

test("Reloading doctor selection after clearing the session returns to login", async ({ page }) => {
  await page.goto("/auth.html?mode=login");
  await page.evaluate(() => {
    sessionStorage.setItem("medicare.accessToken", "active-session-token");
  });
  await page.goto("/selectDoctor.html");
  await page.evaluate(() => sessionStorage.clear());

  await page.reload();

  await page.waitForURL("**/auth.html?mode=login");
  await expect(page.locator("#page-title")).toHaveText("Đăng nhập");
});

test("Doctor selection supports search, specialty filtering, and selection", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("medicare.accessToken", "active-session-token");
  });
  await page.goto("/selectDoctor.html");

  const doctorCards = page.locator("#doctor-list [data-testid^='doctor-card-']");
  await expect(doctorCards).toHaveCount(4);

  await page.locator("#doctor-search-input").fill("Thu Hà");
  await expect(doctorCards).toHaveCount(1);
  await expect(page.locator("#doctor-card-DOC-03")).toBeVisible();

  await page.locator("#doctor-search-input").fill("");
  await page.getByRole("button", { name: "Tim mạch", exact: true }).click();
  await expect(doctorCards).toHaveCount(1);
  await expect(page.locator("#doctor-card-DOC-02")).toBeVisible();

  await page.locator("#select-doctor-btn-DOC-02").click();
  await expect(page.locator("#selected-doctor-label")).toHaveText(
    "Đã chọn: BS. Trần Thanh Tâm",
  );
  await page.locator("#continue-doctor-selection").click();
  expect(await page.evaluate(() => sessionStorage.getItem("medicare.selectedDoctorId"))).toBe(
    "DOC-02",
  );
});
