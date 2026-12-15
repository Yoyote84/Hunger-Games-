import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const pcStyles = readFileSync(new URL("../../components/platform/pc/pc.module.css", import.meta.url), "utf8");
const computerShell = readFileSync(new URL("../../components/panem/PanemTerminalShell.tsx", import.meta.url), "utf8");
const pcLayout = pcStyles.slice(pcStyles.indexOf("/* PANEM PC — structure du châssis alignée"));

test("le châssis desktop reprend l'ordre matériel de PANEM PC sur Android", () => {
  assert.ok(pcLayout.length > 0, "les règles de structure PANEM PC doivent exister");
  assert.ok(pcLayout.includes('"display display"\n    "side expansion"\n    "controls controls"'));
  assert.ok(pcLayout.includes(".panem-station-masthead") && pcLayout.includes("display: none !important;"));
  assert.ok(pcLayout.includes(".panem-sponsor-hardware-grid") && pcLayout.includes("grid-template-columns: repeat(4, minmax(0, 1fr)) !important;"));
  assert.ok(pcLayout.includes(".panem-mentor-expansion-modules") && pcLayout.includes("grid-template-columns: repeat(4, minmax(0, 1fr)) !important;"));
  assert.ok(pcLayout.includes(".panem-mentor-expansion-modules") && pcLayout.includes("grid-template-rows: repeat(2, minmax(0, 1fr)) !important;"));
  assert.ok(pcLayout.includes('content: "PANEM PC";'));
  assert.ok(pcLayout.includes(".panem-computer-base") && pcLayout.includes("grid-area: controls !important;"));
});

test("les commandes physiques et le bouton d'alimentation restent présents", () => {
  assert.ok(computerShell.includes('className="panem-computer-base"'));
  assert.ok(computerShell.includes("panem-computer-control--power"));
  assert.ok(computerShell.includes("panem-power-switch-pusher--vintage"));
  assert.ok(computerShell.includes("ALIMENTATION"));
});
