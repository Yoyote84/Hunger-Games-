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

    const expansionGrid = page.locator(".panem-mentor-expansion-modules");
    await expansionGrid.waitFor({ state: "visible", timeout: 10000 });
    const moduleGridMetrics = await expansionGrid.evaluate(grid => {
      const cards = Array.from(grid.querySelectorAll(".panem-mentor-expansion-module"));
      const titles = cards.map(card => card.querySelector(".panem-mentor-expansion-copy strong"));
      const descriptions = cards.map(card => card.querySelector(".panem-mentor-expansion-copy small"));
      const textNodes = [...titles, ...descriptions].filter(Boolean);
      return {
        columns: getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length,
        cardCount: cards.length,
        minCardWidth: cards.length ? Math.min(...cards.map(card => card.getBoundingClientRect().width)) : 0,
        visibleTitles: titles.every(title => title && title.getBoundingClientRect().width > 0 && title.getBoundingClientRect().height > 0),
        textFits: textNodes.every(node => node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1),
        textSizes: textNodes.map(node => ({text:node.textContent?.trim() ?? "",fontSize:getComputedStyle(node).fontSize,scrollWidth:node.scrollWidth,clientWidth:node.clientWidth,scrollHeight:node.scrollHeight,clientHeight:node.clientHeight}))
      };
    });
    const expectedModuleColumns = scenario.viewport.width <= 1250 ? 1 : 2;
    const minModuleCardWidth = expectedModuleColumns === 1 ? 150 : 75;
    assert.equal(moduleGridMetrics.cardCount, 8, "Les huit modules de mentor doivent être présents.");
    assert.equal(moduleGridMetrics.columns, expectedModuleColumns,
      "La grille des modules doit adopter le nombre de colonnes prévu pour cette largeur de PC.");
    assert.ok(moduleGridMetrics.minCardWidth >= minModuleCardWidth,
      "Les cartes des modules ne doivent pas être écrasées (largeur minimale attendue : " + minModuleCardWidth + "px, constatée : " + moduleGridMetrics.minCardWidth.toFixed(1) + "px).");
    assert.equal(moduleGridMetrics.visibleTitles, true, "Les titres des huit modules doivent garder une surface visible.");
    assert.equal(moduleGridMetrics.textFits, true,
      "Les titres et descriptions des huit modules doivent être lisibles sans texte coupé : " + JSON.stringify(moduleGridMetrics.textSizes));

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
    await page.waitForFunction(() => {
      const lines = Array.from(document.querySelectorAll(".panem-boot-line"));
      return lines.length === 6 && lines.every(line => Number(getComputedStyle(line).opacity) >= 0.95);
    }, null, { timeout: 5000 });

    const bootMetrics = await page.evaluate(() => {
      const line = document.querySelector(".panem-boot-line");
      const lines = Array.from(document.querySelectorAll(".panem-boot-line"));
      const textRows = Array.from(document.querySelectorAll(".panem-boot-line span"));
      return {
        fontSize: line ? getComputedStyle(line).fontSize : "",
        lineCount: lines.length,
        heading: document.querySelector(".panem-boot-heading strong")?.textContent?.trim() ?? "",
        allLinesVisible: lines.every(row => Number(getComputedStyle(row).opacity) >= 0.95),
        textRowsFit: textRows.every(row => row.scrollWidth <= row.clientWidth + 1)
      };
    });
    assert.equal(bootMetrics.lineCount, 6, "Les six lignes du démarrage doivent être présentes.");
    assert.equal(bootMetrics.heading, "DÉMARRAGE DU SYSTÈME", "L'intitulé de démarrage doit être visible.");
    assert.equal(bootMetrics.allLinesVisible, true, "Les six lignes doivent être entièrement apparues avant la fin du démarrage.");
    assert.equal(bootMetrics.textRowsFit, true, "Aucune ligne du démarrage ne doit être tronquée.");
    assert.ok(parseFloat(bootMetrics.fontSize) >= 14,
      "Le texte du démarrage doit rester lisible dans le CRT (taille constatée : " + bootMetrics.fontSize + ").");
    await page.screenshot({
      path: artifactDir + "/panem-boot-" + scenario.name + ".png",
      fullPage: false
    });

    await page.locator(".panem-computer-screen-overlay .crt-phase-title .crt-title-screen").waitFor({
      state: "visible",
      timeout: 15000
    });

    const titleScreen = page.locator(".panem-computer-screen-overlay .crt-title-screen");
    const glass = page.locator(".panem-computer-glass");
    const title = page.locator(".crt-title-identity h1");
    const logoButton = page.locator(".crt-entry-image-button");
    const logo = page.locator(".crt-entry-image");
    const entryLabel = page.locator(".crt-entry-label");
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
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        visible: rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none"
      };
    });
    const titleIdentity = page.locator(".crt-title-identity");
    const identityMetrics = await titleIdentity.evaluate(element => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        position: style.position,
        width: rect.width,
        height: rect.height,
        visible: rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none"
      };
    });
    assert.equal(identityMetrics.position, "absolute",
      "Le conteneur du titre doit être positionné dans le tube.");
    assert.equal(identityMetrics.visible, true, "Le conteneur du titre doit être visible.");
    assert.equal(titleMetrics.visible, true, "Le texte du titre ne doit pas être masqué ou réduit à zéro.");
    assert.ok(titleMetrics.right <= (await glass.boundingBox()).x + (await glass.boundingBox()).width + 3,
      "Le titre doit rester à l'intérieur de la vitre.");

    const glassBox = await glass.boundingBox();
    const screenBox = await titleScreen.boundingBox();
    assert.ok(glassBox && screenBox, "La vitre CRT et l'écran de titre doivent avoir des dimensions mesurables.");
    const ratio = glassBox.width / glassBox.height;
    const screenRatio = screenBox.width / screenBox.height;
    process.stdout.write("CRT_GEOMETRY " + JSON.stringify({
      viewport: scenario.viewport,
      glass: { width: glassBox.width, height: glassBox.height, ratio: ratio.toFixed(4) },
      title: { width: screenBox.width, height: screenBox.height, ratio: screenRatio.toFixed(4) }
    }) + "\\n");
    await page.screenshot({
      path: artifactDir + "/panem-geometry-" + scenario.name + ".png",
      fullPage: false
    });
    assert.ok(Math.abs(ratio - (4 / 3)) < 0.01,
      "La vitre active PC doit respecter le vrai ratio 4:3 (ratio constaté : " + ratio.toFixed(4) + ").");
    assert.ok(Math.abs(screenRatio - (4 / 3)) < 0.02,
      "La surface du titre doit elle aussi être en 4:3 (ratio constaté : " + screenRatio.toFixed(4) + ").");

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
        naturalHeight: image?.naturalHeight ?? 0,
        currentSrc: image?.currentSrc ?? "",
        imageObjectFit: image ? getComputedStyle(image).objectFit : ""
      };
    });
    assert.equal(logoMetrics.position, "absolute", "Le bouton-logo doit être positionné dans l'écran.");
    assert.ok(Math.abs(logoMetrics.width - logoMetrics.height) < 2,
      "Le bouton-logo doit rester carré et ne pas être écrasé.");
    assert.ok(logoMetrics.currentSrc.endsWith("/icons/panem-512.png"),
      "L'écran-titre doit utiliser l'emblème Panem local, sans dépendance distante.");
    assert.equal(logoMetrics.naturalWidth, 512, "L'emblème local doit être chargé en 512 px de large.");
    assert.equal(logoMetrics.naturalHeight, 512, "L'emblème local doit être chargé en 512 px de haut.");
    assert.ok(logoMetrics.imageWidth > 0 && logoMetrics.imageHeight > 0,
      "L'image du logo doit avoir une surface visible.");
    assert.ok(Math.abs(logoMetrics.imageWidth - logoMetrics.imageHeight) < 2,
      "Le fichier emblème doit rester carré dans son bouton.");
    assert.equal(logoMetrics.imageObjectFit, "contain",
      "Le sceau ne doit pas être déformé à l'intérieur du bouton.");
    assert.ok(logoMetrics.left >= screenBox.x - 2 && logoMetrics.top >= screenBox.y - 2 &&
      logoMetrics.right <= screenBox.x + screenBox.width + 2 &&
      logoMetrics.bottom <= screenBox.y + screenBox.height + 2,
      "Le logo doit rester entièrement à l'intérieur de l'écran-titre.");
    await entryLabel.waitFor({ state: "visible", timeout: 5000 });
    assert.equal((await entryLabel.innerText()).trim(), "ENTRER",
      "Le bouton d'entrée doit afficher son libellé et ne pas être une image muette.");
    const entryLabelMetrics = await entryLabel.evaluate(element => ({
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
      fontSize: getComputedStyle(element).fontSize,
      visible: element.getBoundingClientRect().width > 0 && element.getBoundingClientRect().height > 0
    }));
    assert.equal(entryLabelMetrics.visible, true, "Le libellé ENTRER doit être visible.");
    assert.ok(parseFloat(entryLabelMetrics.fontSize) >= 9,
      "Le libellé ENTRER doit rester lisible.");
    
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
