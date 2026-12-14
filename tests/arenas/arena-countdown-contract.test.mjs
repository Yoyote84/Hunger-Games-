import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const countdown = readFileSync(new URL("../../components/panem/useArenaCountdown.ts", import.meta.url), "utf8");

test("l'orchestrateur délègue le chronomètre audio à son module dédié", () => {
  assert.match(app, /import useArenaCountdown, \{ type ArenaCountdownLaunchTarget \} from "@\/components\/panem\/useArenaCountdown"/);
  assert.match(app, /useArenaCountdown\(\{/);
  assert.doesNotMatch(app, /const \[arenaCountdownStatus, setArenaCountdownStatus\]/);
  assert.doesNotMatch(app, /function updateArenaCountdownFromAudio\(/);
  assert.doesNotMatch(app, /function handleArenaCountdownAudioError\(/);
});

test("le contrôleur garde le repère de départ à 50 secondes et le fallback audio de 55,2 secondes", () => {
  assert.match(countdown, /LAUNCH_AT_SECONDS = 50/);
  assert.match(countdown, /DEFAULT_AUDIO_DURATION = 55\.2/);
  assert.match(countdown, /Math\.ceil\(LAUNCH_AT_SECONDS - elapsed\)/);
  assert.match(countdown, /elapsed >= LAUNCH_AT_SECONDS/);
  assert.match(countdown, /audio\.readyState < 3/);
});

test("le lancement audio conserve le volume borné et le verrouillage de navigation", () => {
  assert.match(countdown, /audio\.volume = Math\.max\(0, Math\.min\(1, gameVolume \/ 100\)\)/);
  assert.match(countdown, /simulationNavigationLockedRef\.current = true/);
  assert.match(countdown, /simulationNavigationLockedRef\.current = false/);
  assert.match(countdown, /audio\.pause\(\)[\s\S]*audio\.currentTime = 0/);
});

test("le contrôleur conserve les états et les erreurs des transitions du compte à rebours", () => {
  for (const token of ["starting", "playing", "launching", "error", "markLaunching", "failLaunch", "resetAfterLaunch"]) {
    assert.ok(countdown.includes(token), "transition manquante : " + token);
  }
  assert.match(countdown, /Le fichier audio du départ est introuvable/);
  assert.match(countdown, /Impossible de lire le fichier audio du départ/);
  assert.match(countdown, /La lecture du compte à rebours a été bloquée/);
});
