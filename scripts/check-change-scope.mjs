import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

export function isAllowedPath(filePath, allowedPatterns) {
  const file = filePath.replaceAll("\\", "/").replace(/^\.\//, "");
  return allowedPatterns.some((rawPattern) => {
    const pattern = rawPattern.trim().replaceAll("\\", "/").replace(/^\.\//, "");
    if (!pattern || pattern.startsWith("/") || pattern.split("/").includes("..")) return false;
    if (pattern === file || pattern === "**") return true;
    if (pattern.endsWith("/**")) return file.startsWith(pattern.slice(0, -2));
    if (pattern.endsWith("/")) return file.startsWith(pattern);
    if (pattern.includes("*")) {
      const escaped = pattern
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replaceAll("**", "\u0000")
        .replaceAll("*", "[^/]*")
        .replaceAll("\u0000", ".*");
      return new RegExp("^" + escaped + "$").test(file);
    }
    return false;
  });
}

function extractSection(body, title) {
  const lines = body.split(/\r?\n/);
  const heading = "## " + title;
  const start = lines.findIndex((line) => line.trim() === heading);
  if (start < 0) return "";
  const content = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s+/.test(lines[index].trim())) break;
    content.push(lines[index]);
  }
  return content.join("\n").replace(/<!--[\s\S]*?-->/g, "").trim();
}

function fail(message) {
  console.error("Contrôle du périmètre : " + message);
  process.exitCode = 1;
}

const eventPath = process.env.GITHUB_EVENT_PATH;
if (!eventPath) {
  console.log("Contrôle du périmètre ignoré hors événement GitHub.");
} else {
  const event = JSON.parse(readFileSync(eventPath, "utf8"));
  const pullRequest = event.pull_request;
  if (!pullRequest) {
    console.log("Contrôle du périmètre ignoré : événement sans pull request.");
  } else {
    const body = pullRequest.body ?? "";
    const sections = {
      objectif: extractSection(body, "Objectif exact"),
      autorises: extractSection(body, "Fichiers autorisés"),
      preserves: extractSection(body, "Ce qui doit rester inchangé"),
      tests: extractSection(body, "Tests / vérifications prévues")
    };
    for (const [name, value] of Object.entries(sections)) {
      if (!value) fail("rubrique obligatoire vide ou absente : " + name);
    }

    const patterns = sections.autorises
      .split(/\r?\n/)
      .map((line) => line.match(/^\s*[-*]\s+(.+?)\s*$/)?.[1]?.replaceAll(String.fromCharCode(96), "").trim())
      .filter(Boolean);

    if (patterns.length === 0) {
      fail("indiquer au moins un chemin ou motif sous « Fichiers autorisés ».");
    } else {
      const base = process.env.GITHUB_BASE_REF;
      if (!base) {
        fail("GITHUB_BASE_REF est absent ; impossible de comparer le diff.");
      } else {
        const changedFiles = execFileSync("git", [
          "diff", "--name-only", "--diff-filter=ACMRT", "origin/" + base + "...HEAD"
        ], { encoding: "utf8" }).split(/\r?\n/).filter(Boolean);
        const unexpected = changedFiles.filter((file) => !isAllowedPath(file, patterns));
        if (unexpected.length) {
          fail("fichiers hors périmètre :\n" + unexpected.map((file) => "  - " + file).join("\n"));
        } else {
          console.log("Périmètre validé : " + changedFiles.length + " fichier(s), tous autorisés.");
        }
      }
    }
  }
}
