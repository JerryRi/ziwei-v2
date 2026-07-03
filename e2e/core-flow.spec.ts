import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("ZiweiKnows 核心流程 E2E", () => {
  test("Landing → Birth Input → Chart 全流程", async ({ page }) => {
    // 1. Landing
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /洞见人生/i })).toBeVisible();

    // 2. 进生辰输入
    await page.getByRole("link", { name: /开始排盘/i }).click();
    await expect(page.getByRole("heading", { name: /输入生辰/i })).toBeVisible();

    // 3. 填表
    await page.getByLabel("年").fill("1990");
    await page.getByLabel("月").fill("1");
    await page.getByLabel("日").fill("15");
    await page.getByLabel("时辰").fill("12");
    await page.getByRole("button", { name: /开始排盘/i }).click();

    // 4. 命盘页
    await expect(page.getByRole("heading", { name: /你的紫微命盘/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/十二宫位/i)).toBeVisible();
  });

  test("Landing 页面无 A11y critical 错误", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const critical = results.violations.filter((v) => v.impact === "critical");
    expect(critical, JSON.stringify(critical, null, 2)).toEqual([]);
  });

  test("Birth Input 页面无 A11y critical 错误", async ({ page }) => {
    await page.goto("/birth-input");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    const critical = results.violations.filter((v) => v.impact === "critical");
    expect(critical, JSON.stringify(critical, null, 2)).toEqual([]);
  });

  test("移动端响应式", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    await page.goto("/");
    // 验证移动端能正常显示
    await expect(page.getByRole("heading", { name: /洞见人生/i })).toBeVisible();
  });
});