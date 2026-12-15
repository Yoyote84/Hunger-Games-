import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const pcStyles = readFileSync(new URL("../../components/platform/pc/pc.module.css", import.meta.url), "utf8");
const computerShell = readFileSync(new URL("../../components/panem/PanemTerminalShell.tsx", import.meta.url), "utf8");
const pcLayout = pcStyles.slice(pcStyles.lastIndexOf("/* PANEM PC — structure"));

test("le châssis desktop reprend l'ordre matériel de PANEM PC sur Android", () => {
  assert.ok(pcLayout.length > 0, "les règles de structure PANEM PC doivent exister");
  assert.match(pcLayout, /grid-template-areas:[\\s\\S]*"display display"[\\s\\S]*"side expansion"[\\s\\S]*"controls controls"/);
  assert.match(pcLayout, /panem-station-masthead[\\s\\S]*display:\\s*none/);
  assert.match(pcLayout, /panem-sponsor-hardware-grid[\\s\\S]*grid-template-columns: repeat\\(4, minmax\\(0, 1fr\\)\\)/);
  assert.match(pcLayout, /panem-mentor-expansion-modules[\\s\\S]*grid-template-columns: repeat\\(4, minmax\\(0, 1fr\\)\\)/);
  assert.match(pcLayout, /panem-computer-display-brand span::after[\\s\\S]*content: "PANEM PC"/);
  assert.match(pcLayout, /panem-computer-base[\\s\\S]*grid-area: controls/);
});

test("les commandes physiques et le bouton d'alimentation restent présents", () => {
  assert.match(computerShell, /className="panem-computer-base"/);
  assert.match(computerShell, /panem-computer-control--power/);
  assert.match(computerShell, /panem-power-switch-pusher--vintage/);
  assert.match(computerShell, /ALIMENTATION/);
});
