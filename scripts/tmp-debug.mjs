import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 850 } });
await page.goto("http://localhost:5199/#/builder");
await page.getByTestId("quiz-builder").waitFor();
console.log(await page.getByRole("button").allInnerTexts());
console.log(page.url());
await browser.close();
