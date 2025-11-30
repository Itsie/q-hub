import { chromium } from "playwright";
import * as fs from "fs";
import * as path from "path";

const BASE_URL = "http://localhost:5000";
const OUTPUT_DIR = "figma-exports";

const pages = [
  { path: "/", name: "01-dashboard" },
  { path: "/team", name: "02-team-uebersicht" },
  { path: "/employees", name: "03-mitarbeiter-liste" },
  { path: "/employees/e1", name: "04-mitarbeiter-detail" },
  { path: "/skills", name: "05-skills" },
  { path: "/job-profiles", name: "06-taetigkeitsprofile" },
  { path: "/trainings", name: "07-unterweisungen" },
  { path: "/matrix/skills", name: "08-qualifikations-matrix" },
  { path: "/matrix/trainings", name: "09-unterweisungs-matrix" },
  { path: "/bulk-assign", name: "10-massenzuweisung" },
  { path: "/ai-assistant", name: "11-ki-assistent" },
  { path: "/approvals", name: "12-genehmigungen" },
  { path: "/training-calendar", name: "13-schulungskalender" },
  { path: "/cost-centers", name: "14-kostenstellen" },
  { path: "/settings", name: "15-einstellungen" },
  { path: "/help", name: "16-hilfe" },
];

async function exportPages() {
  if (fs.existsSync(OUTPUT_DIR)) {
    fs.rmSync(OUTPUT_DIR, { recursive: true });
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
  });
  const page = await context.newPage();

  console.log("Starting Figma HTML export (Light Mode, Full Page)...\n");

  for (const pageInfo of pages) {
    const url = `${BASE_URL}${pageInfo.path}`;
    console.log(`Exporting: ${pageInfo.name} (${url})`);

    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
      
      // Force light mode - remove dark class from html element
      await page.evaluate(() => {
        document.documentElement.classList.remove("dark");
        document.documentElement.style.colorScheme = "light";
        // Also update localStorage to persist light theme
        localStorage.setItem("theme", "light");
      });
      
      // Wait for theme change to apply
      await page.waitForTimeout(500);
      
      // Expand all scrollable areas to show full content
      await page.evaluate(() => {
        // Find the main content area and expand it
        const mainContent = document.querySelector("main");
        if (mainContent) {
          (mainContent as HTMLElement).style.height = "auto";
          (mainContent as HTMLElement).style.overflow = "visible";
        }
        
        // Expand sidebar provider container
        const sidebarContainer = document.querySelector("[data-sidebar]")?.closest(".flex");
        if (sidebarContainer) {
          (sidebarContainer as HTMLElement).style.height = "auto";
          (sidebarContainer as HTMLElement).style.minHeight = "100vh";
        }
        
        // Make all overflow-hidden/scroll elements visible
        document.querySelectorAll("*").forEach((el) => {
          const style = window.getComputedStyle(el);
          if (style.overflow === "hidden" || style.overflow === "scroll" || style.overflow === "auto") {
            if (el.classList.contains("overflow-y-auto") || el.classList.contains("overflow-auto") || el.classList.contains("overflow-scroll")) {
              (el as HTMLElement).style.overflow = "visible";
              (el as HTMLElement).style.height = "auto";
              (el as HTMLElement).style.maxHeight = "none";
            }
          }
        });
        
        // Expand flex containers with h-screen
        document.querySelectorAll(".h-screen").forEach((el) => {
          (el as HTMLElement).style.height = "auto";
          (el as HTMLElement).style.minHeight = "100vh";
        });
      });
      
      await page.waitForTimeout(1000);

      // Get the actual page height after expansion
      const bodyHeight = await page.evaluate(() => {
        return Math.max(
          document.body.scrollHeight,
          document.body.offsetHeight,
          document.documentElement.scrollHeight,
          document.documentElement.offsetHeight
        );
      });

      // Resize viewport to capture full content
      await page.setViewportSize({ width: 1920, height: Math.max(1080, bodyHeight) });
      await page.waitForTimeout(500);

      // Collect all styles
      const styles = await page.evaluate(() => {
        const styleSheets = Array.from(document.styleSheets);
        let allCSS = "";
        
        styleSheets.forEach((sheet) => {
          try {
            if (sheet.cssRules) {
              Array.from(sheet.cssRules).forEach((rule) => {
                allCSS += rule.cssText + "\n";
              });
            }
          } catch (e) {
          }
        });

        const inlineStyles = Array.from(document.querySelectorAll("style"));
        inlineStyles.forEach((style) => {
          allCSS += style.textContent + "\n";
        });

        return allCSS;
      });

      const bodyHTML = await page.evaluate(() => {
        return document.body.innerHTML;
      });

      const bodyClasses = await page.evaluate(() => {
        return document.body.className;
      });

      // Force light mode in HTML export (no dark class)
      const htmlClasses = await page.evaluate(() => {
        return document.documentElement.className.replace("dark", "").trim();
      });

      const fullHTML = `<!DOCTYPE html>
<html lang="de" class="${htmlClasses}" style="color-scheme: light;">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=1920">
  <title>Q-Hub - ${pageInfo.name}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    ${styles}
    /* Force light mode overrides */
    :root { color-scheme: light !important; }
    html { color-scheme: light !important; }
  </style>
</head>
<body class="${bodyClasses}">
  ${bodyHTML}
</body>
</html>`;

      const outputPath = path.join(OUTPUT_DIR, `${pageInfo.name}.html`);
      fs.writeFileSync(outputPath, fullHTML, "utf-8");

      // Take full page screenshot
      const screenshotPath = path.join(OUTPUT_DIR, `${pageInfo.name}.png`);
      await page.screenshot({ 
        path: screenshotPath, 
        fullPage: true,
        type: "png"
      });

      console.log(`  ✓ Saved: ${outputPath}`);
      console.log(`  ✓ Screenshot: ${screenshotPath} (height: ${bodyHeight}px)`);
    } catch (error) {
      console.error(`  ✗ Error exporting ${pageInfo.name}:`, error);
    }
  }

  await browser.close();
  console.log("\n✓ Export complete! Files saved to:", OUTPUT_DIR);
}

exportPages().catch(console.error);
