import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openCity } from "./city";

for (const path of ["/", "/b/dns/"]) {
  test(`has no serious accessibility violations on ${path}`, async ({
    page,
  }) => {
    await openCity(page, path);
    await page.waitForTimeout(600);

    const { violations } = await new AxeBuilder({ page }).analyze();
    const serious = violations.filter(
      ({ impact }) => impact === "serious" || impact === "critical",
    );

    expect(
      serious.map(
        ({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(" | ")}`,
      ),
    ).toEqual([]);
  });
}
