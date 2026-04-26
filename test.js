import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/');
  
  await page.fill('input[placeholder="e.g. ADD R1, R2, R3"]', 'ADD R10, R11, R12');
  
  await page.click('button:has-text("Add")');
  
  const count = await page.locator('li').count();
  console.log('Instructions count:', count);
  
  await browser.close();
})();
