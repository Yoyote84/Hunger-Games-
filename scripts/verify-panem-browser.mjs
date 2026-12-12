import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const baseUrl = process.env.PANEM_BASE_URL ?? "http://127.0.0.1:4173";
const artifactDir = "artifacts";
await mkdir(artifactDir, { recursive: true });

const scenarios = [
  { name: "desktop-1440x900", viewport: { width: 1440, height: 900 } },
  { name: "desktop-1024x768", viewport: { width: 1024, height: 768 } }
];

const browser = await chromium.launch({ headless: true });
const failures = [];

try {
  for (const scenario of scenarios) {
    const page = await browser.newPage({ viewport: scenario.viewport, deviceScaleFactor: 1 });
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));

    await page.goto(baseUrl + "/pc", { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.locator(".panem-terminal-station").waitFor({ state: "visible", timeout: 30000 });

    const powerSwitch = page.locator(".panem-computer-control--power");
    await powerSwitch.waitFor({ state: "visible", timeout: 15000 });
    await powerSwitch.click();

    await page.locator(".panem-computer-screen-overlay .crt-phase-broadcast").waitFor({
      state: "visible",
      timeout: 12000
    });

    const broadcastVideo = page.locator(".panem-computer-screen-overlay .crt-broadcast-video");
    await broadcastVideo.waitFor({ state: "attached", timeout: 10000 });
    const broadcastFit = await broadcastVideo.evaluate(element => getComputedStyle(element).objectFit);
    assert.equal(broadcastFit, "contain", "La vidéo d'introduction doit être contenue dans le CRT, sans recadrage.");

    const skipButton = page.locator(".panem-computer-screen-overlay .crt-skip-button");
    await skipButton.click();

    const bootScreen = page.locator(".panem-computer-screen-overlay .panem-boot-sequence");
    await bootScreen.waitFor({ state: "visible", timeout: 5000 });
    const bootMetrics = await page.evaluate(() => {
      const line = document.querySelector(".panem-boot-line");
      const lines = document.querySelectorAll(".panem-boot-line");
      return {
        fontSize: line ? getComputedStyle(line).fontSize : "",
        lineCount: lines.length
      };
    });
    assert.equal(bootMetrics.lineCount, 6, "Les six lignes du démarrage doivent être présentes.");
    assert.ok(parseFloat(bootMetrics.fontSize) >= 10,
      "Le texte du démarrage doit rester lisible dans le CRT (taille constatée : " + bootMetrics.fontSize + ").");

    await page.locator(".panem-computer-screen-overlay .crt-phase-title .crt-title-screen").waitFor({
      state: "visible",
      timeout: 15000
    });

    const titleScreen = page.locator(".panem-computer-screen-overlay .crt-title-screen");
    const glass = page.locator(".panem-computer-glass");
    const title = page.locator(".crt-title-identity h1");
    const logoButton = page.locator(".crt-entry-image-button");
    const logo = page.locator(".crt-entry-image");
    const titleVideo = page.locator(".crt-title-video");

    assert.match((await title.innerText()).trim(), /EXPIATION/i, "Le titre de l'application doit être visible.");
    const titleMetrics = await title.evaluate(element => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        text: element.textContent?.trim() ?? "",
        position: style.position,
        fontSize: style.fontSize,
        width: rect.width,
        height: rect.height,
        right: rect.right,
        bottom: rect.bottom,
        visible: rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none"
      };
    });
    const titleDiagnostics = await title.evaluate(element => {
      const selector = ".panem-terminal-station .panem-computer-screen-overlay .crt-intro .crt-title-screen .crt-title-identity";
      const ancestry = [];
      let current = element;
      while (current && ancestry.length < 8) {
        ancestry.push({
          tag: current.tagName,
          classes: current.className?.baseVal ?? current.className ?? "",
          position: getComputedStyle(current).position
        });
        current = current.parentElement;
      }
      const matchingRules = [];
      const collect = (rules) => {
        for (const rule of rules) {
          if (rule.cssRules) collect(rule.cssRules);
          else if (rule.selectorText?.includes("crt-title-identity")) matchingRules.push(rule.cssText);
        }
      };
      for (const sheet of document.styleSheets) {
        try { collect(sheet.cssRules); } catch { /* Cross-origin stylesheets are not inspected. */ }
      }
      return {
        matchesExpectedSelector: element.matches(selector),
        stationClasses: document.querySelector(".panem-terminal-station")?.className ?? "",
        ancestry,
        matchingRules: matchingRules.slice(-8)
      };
    });
    await page.screenshot({
      path: artifactDir + "/panem-debug-" + scenario.name + ".png",
      fullPage: false
    });
    process.stdout.write("TITLE_DIAGNOSTICS " + JSON.stringify(titleDiagnostics) + "\\n");
    assert.equal(titleMetrics.position, "absolute", "Le bloc d'identité doit être positionné dans le tube.");
    assert.equal(titleMetrics.visible, true, "Le titre ne doit pas être masqué ou réduit à zéro.");
    assert.ok(titleMetrics.right <= (await glass.boundingBox()).x + (await glass.boundingBox()).width + 3,
      "Le titre doit rester à l'intérieur de la vitre.");

    const glassBox = await glass.boundingBox();
    const screenBox = await titleScreen.boundingBox();
    assert.ok(glassBox && screenBox, "La vitre CRT et l'écran de titre doivent avoir des dimensions mesurables.");
    const ratio = glassBox.width / glassBox.height;
    assert.ok(Math.abs(ratio - (4 / 3)) < 0.07,
      "La vitre PC doit respecter le ratio 4:3 (ratio constaté : " + ratio.toFixed(3) + ").");
    assert.ok(Math.abs(screenBox.width / screenBox.height - ratio) < 0.04,
      "La surface du titre doit épouser le ratio de la vitre.");

    const videoMetrics = await titleVideo.evaluate(element => ({
      objectFit: getComputedStyle(element).objectFit,
      position: getComputedStyle(element).position,
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height
    }));
    assert.equal(videoMetrics.objectFit, "contain", "La vidéo de titre doit garder son cadrage intégral.");
    assert.equal(videoMetrics.position, "absolute", "La vidéo de titre doit rester superposée dans la vitre.");
    assert.ok(Math.abs(videoMetrics.width - screenBox.width) < 2 && Math.abs(videoMetrics.height - screenBox.height) < 2,
      "La vidéo de titre doit occuper la surface 4:3, sans déborder.");

    await logo.waitFor({ state: "attached" });
    await page.waitForFunction(() => {
      const image = document.querySelector(".crt-entry-image");
      return image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0;
    }, null, { timeout: 12000 });

    const logoMetrics = await logoButton.evaluate(button => {
      const image = button.querySelector("img");
      const buttonRect = button.getBoundingClientRect();
      const imageRect = image?.getBoundingClientRect();
      const style = getComputedStyle(button);
      return {
        position: style.position,
        aspectRatio: style.aspectRatio,
        width: buttonRect.width,
        height: buttonRect.height,
        imageWidth: imageRect?.width ?? 0,
        imageHeight: imageRect?.height ?? 0,
        left: buttonRect.left,
        top: buttonRect.top,
        right: buttonRect.right,
        bottom: buttonRect.bottom,
        naturalWidth: image?.naturalWidth ?? 0,
        naturalHeight: image?.naturalHeight ?? 0
      };
    });
    assert.equal(logoMetrics.position, "absolute", "Le bouton-logo doit être positionné dans l'écran.");
    assert.ok(Math.abs(logoMetrics.width - logoMetrics.height) < 2,
      "Le bouton-logo doit rester carré et ne pas être écrasé.");
    assert.ok(logoMetrics.naturalWidth > 0 && logoMetrics.naturalHeight > 0,
      "Le logo doit charger une image réelle (avec repli local en cas d'échec distant).");
    assert.ok(logoMetrics.imageWidth > 0 && logoMetrics.imageHeight > 0,
      "L'image du logo doit avoir une surface visible.");
    assert.ok(logoMetrics.left >= screenBox.x - 2 && logoMetrics.top >= screenBox.y - 2 &&
      logoMetrics.right <= screenBox.x + screenBox.width + 2 &&
      logoMetrics.bottom <= screenBox.y + screenBox.height + 2,
      "Le logo doit rester entièrement à l'intérieur de l'écran-titre.");

    await page.screenshot({
      path: artifactDir + "/panem-title-" + scenario.name + ".png",
      fullPage: false
    });

    assert.equal(pageErrors.length, 0,
      "Erreurs JavaScript dans " + scenario.name + " : " + pageErrors.join(" | "));

    process.stdout.write(JSON.stringify({
      scenario: scenario.name,
      result: "PASS",
      glassRatio: ratio.toFixed(3),
      titleFont: titleMetrics.fontSize,
      logoSize: Math.round(logoMetrics.width) + "x" + Math.round(logoMetrics.height),
      videoFit: videoMetrics.objectFit
    }) + "\n");

    await page.close();
  }
} catch (error) {
  failures.push(error);
} finally {
  await browser.close();
}

if (failures.length) {
  for (const failure of failures) {
    process.stderr.write((failure instanceof Error ? failure.stack : String(failure)) + "\n");
  }
  process.exitCode = 1;
}
