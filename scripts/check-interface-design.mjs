import { existsSync, readFileSync } from "node:fs";

const page = readFileSync("app/page.tsx", "utf8");
const computerShell = readFileSync("components/panem/TelevisionShell.tsx", "utf8");
const multiplayer = readFileSync("components/MultiplayerPanel.tsx", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const workflow = readFileSync(".github/workflows/ci.yml", "utf8");

const screens = [
  { id: "foundation", name: "Archives nationales", wrapper: "archive-station", marker: ".archive-film-reel", file: "app/interfaces/archives.css" },
  { id: "districts", name: "Districts", wrapper: "district-broadcast-station", marker: ".district-tuning-console", file: "app/interfaces/districts.css" },
  { id: "tributes", name: "Tributs", wrapper: "reaping-broadcast-studio", marker: ".reaping-contact-sheet", file: "app/interfaces/tributes.css" },
  { id: "simulation", name: "Arène", wrapper: "arena-live-studio", marker: ".arena-broadcast-opening", file: "app/interfaces/arena.css" },
  { id: "multiplayer", name: "Réseau national", wrapper: "multiplayer-content", marker: ".national-switchboard", file: "app/interfaces/network.css" },
  { id: "settings", name: "Régie", wrapper: "capitol-regie-studio", marker: ".regie-control-board", file: "app/interfaces/settings.css" }
];

const errors = [];
if (!computerShell.includes("panem-computer-sidebar") || !computerShell.includes("panem-computer-display")) {
  errors.push("La structure du poste informatique Panem est absente.");
}
if (!computerShell.includes("panem-computer-keyboard") || !computerShell.includes("panem-computer-controls")) {
  errors.push("Le clavier et les commandes du terminal sont absents.");
}
if (!page.includes("<PanemComputerShell") || !computerShell.includes("data-interface={activeChannel}") || !computerShell.includes("scene-interface--")) {
  errors.push("L’ordinateur central doit identifier la rubrique active.");
}
if (!layout.includes('./interfaces/shared.css')) {
  errors.push("La feuille de structure commune des interfaces n’est pas chargée.");
}
if (!workflow.includes("node scripts/check-interface-design.mjs")) {
  errors.push("Le contrôle anti-régression des interfaces n’est pas lancé par GitHub Actions.");
}

for (const screen of screens) {
  const source = screen.id === "multiplayer" ? multiplayer : page;
  if (!source.includes(screen.wrapper)) {
    errors.push(`${screen.name} : conteneur JSX manquant (${screen.wrapper}).`);
  }
  if (!existsSync(screen.file)) {
    errors.push(`${screen.name} : feuille de style manquante (${screen.file}).`);
    continue;
  }
  const styles = readFileSync(screen.file, "utf8");
  if (!styles.includes(`.scene-interface--${screen.id}`) || !styles.includes(screen.marker)) {
    errors.push(`${screen.name} : composition dédiée absente de ${screen.file}.`);
  }
  if (!layout.includes(`./interfaces/${screen.file.split("/").at(-1)}`)) {
    errors.push(`${screen.name} : feuille non importée dans app/layout.tsx.`);
  }
}

if (errors.length) {
  console.error("Échec du contrôle des interfaces indépendantes :");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("Contrôle réussi : terminal Panem, clavier, commandes et 6 interfaces autonomes vérifiés.");
}
