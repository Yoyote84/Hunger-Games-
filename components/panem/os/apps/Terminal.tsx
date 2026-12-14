"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePanemOsContext } from "../OsContext";
import type { OsColorPalette, OsTheme } from "../types";

interface TerminalProps {
  bridge?: any;
  window?: any;
  onClose?: () => void;
}

/**
 * Terminal Panem OS — interface ligne de commande 1980s.
 * Prompt "PANEM OS >", commandes : help, ls, clear, whoami, date, theme, volume, sound, reboot, shutdown.
 */
export function Terminal({ bridge, window, onClose }: TerminalProps) {
  const { state, actions } = usePanemOsContext();
  const palette = /*@__PURE__*/ (() => {
    const themes: Record<string, OsColorPalette> = {
      "phosphor-green": { bg: 0x020204, panel: 0x070b08, panelRaised: 0x0c1410, green: 0x4dff88, greenDim: 0x1d5c3a, amber: 0xffb000, orange: 0xff4d2e, cyan: 0x00e5ff, turquoise: 0x00ffcc, text: 0xcfeee0, border: 0x4dff88, scanline: 0x4dff88 },
      amber: { bg: 0x0a0502, panel: 0x140a04, panelRaised: 0x1c0e06, green: 0xffb000, greenDim: 0x5c3a1d, amber: 0xffb000, orange: 0xff6b2e, cyan: 0xffd000, turquoise: 0xffcc00, text: 0xffefd0, border: 0xffb000, scanline: 0xffb000 },
      cyan: { bg: 0x02040a, panel: 0x040a14, panelRaised: 0x060e1c, green: 0x00e5ff, greenDim: 0x1d5c7a, amber: 0x00ffcc, orange: 0x2e6bff, cyan: 0x00e5ff, turquoise: 0x00ffcc, text: 0xd0eeff, border: 0x00e5ff, scanline: 0x00e5ff },
      orange: { bg: 0x0a0502, panel: 0x140a04, panelRaised: 0x1c0e06, green: 0xff4d2e, greenDim: 0x5c1d1d, amber: 0xffb000, orange: 0xff4d2e, cyan: 0xff8040, turquoise: 0xffaa66, text: 0xffd0c0, border: 0xff4d2e, scanline: 0xff4d2e }
    };
    return themes[state.theme] ?? themes["phosphor-green"];
  })();

  const [lines, setLines] = useState<Array<{ text: string; type: "prompt" | "output" | "error" | "system" }>>([
    { text: "PANEM OS v1.0 — Terminal expérimental (1984)", type: "system" },
    { text: "Tapez 'help' pour la liste des commandes.", type: "system" },
    { text: "PANEM OS > ", type: "prompt" }
  ]);
  const [input, setInput] = useState("");
  const [inputIdx, setInputIdx] = useState(0);
  const history = useRef<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;
  const textColor = `rgb(${t},${t2},${t3})`;
  const greenColor = `rgb(${g},${gr2},${gr3})`;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
    inputRef.current?.focus();
  }, [lines, input]);

  const addLine = useCallback((text: string, type: "output" | "error" | "system" = "output") => {
    setLines((prev) => [...prev, { text, type }]);
  }, []);

  const addPrompt = useCallback(() => {
    setLines((prev) => [...prev, { text: "PANEM OS > ", type: "prompt" }]);
    setInput("");
    setInputIdx(history.current.length);
  }, []);

  const runCommand = useCallback((cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) { addPrompt(); return; }
    history.current.push(trimmed);
    setInputIdx(history.current.length);

    const parts = trimmed.split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    addLine(`> ${trimmed}`, "output");

    switch (command) {
      case "help":
        addLine("Commandes disponibles :", "system");
        addLine("  help       — affiche cette aide");
        addLine("  ls         — liste les fichiers du bureau");
        addLine("  clear      — efface l'écran");
        addLine("  whoami     — identité de la session");
        addLine("  date       — date et heure système");
        addLine("  theme      — change le thème (phosphor-green|amber|cyan|orange)");
        addLine("  volume     — règle le volume (0-100)");
        addLine("  sound      — active/désactive le son");
        addLine("  reboot     — redémarre l'environnement");
        addLine("  shutdown   — arrêt réservé au carré physique ALIMENTATION");
        addLine("  game       — lance l'application Hunger Games");
        break;
      case "ls": {
        const files = state.files;
        if (files.length === 0) { addLine("(aucun fichier)"); }
        else {
          files.forEach((f) => {
            const icon = f.type === "folder" ? "DIR" : f.type === "application" ? "APP" : "FILE";
            addLine(`${icon.padEnd(6)} ${f.size.toString().padStart(5)}  ${f.name}`);
          });
        }
        break;
      }
      case "clear":
        setLines([{ text: "PANEM OS > ", type: "prompt" }]);
        break;
      case "whoami":
        addLine("Utilisateur : MENTOR_DISTRICT (session Panem OS)");
        addLine("Poste : ORDINATEUR PERSONNEL · SYSTÈME LOCAL");
        break;
      case "date": {
        const now = new Date();
        addLine(now.toLocaleString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
        break;
      }
      case "theme": {
        const next = args[0];
        const valid = ["phosphor-green", "amber", "cyan", "orange"];
        if (!next || !valid.includes(next)) {
          addLine(`Thèmes : ${valid.join(", ")}`, "error");
        } else {
          actions.setTheme(next as OsTheme);
          addLine(`Thème passé à : ${next}`);
        }
        break;
      }
      case "volume": {
        const v = Number(args[0]);
        if (!Number.isFinite(v) || v < 0 || v > 100) {
          addLine("Usage : volume <0-100>", "error");
        } else {
          actions.setVolume(v);
          addLine(`Volume : ${v}%`);
        }
        break;
      }
      case "sound":
        actions.setSoundEnabled(!state.soundEnabled);
        addLine(`Son : ${state.soundEnabled ? "ACTIVÉ" : "DÉSACTIVÉ"}`);
        break;
      case "game":
        actions.openWindow("game");
        addLine("Lancement de l'application HUNGER GAMES...");
        break;
      case "reboot":
        addLine("Redémarrage de PANEM OS...", "system");
        setTimeout(() => {
          setLines([{ text: "PANEM OS v1.0 — Redémarrage terminé.", type: "system" }, { text: "PANEM OS > ", type: "prompt" }]);
        }, 1200);
        break;
      case "shutdown":
        addLine("Arrêt logiciel désactivé. Utilisez uniquement le carré physique ALIMENTATION.", "system");
        break;
      default:
        addLine(`Commande inconnue : ${command}`, "error");
    }
    if (command !== "clear") addPrompt();
  }, [state.files, state.soundEnabled, actions, bridge]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        runCommand(input);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (inputIdx > 0) setInputIdx(inputIdx - 1);
        setInput(history.current[inputIdx - 1] ?? "");
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (inputIdx < history.current.length) setInputIdx(inputIdx + 1);
        setInput(history.current[inputIdx] ?? "");
      }
    },
    [input, runCommand, inputIdx]
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  }, []);

  return (
    <div
      className="os-terminal"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: `rgb(${ (palette.bg >> 16) & 255 },${ (palette.bg >> 8) & 255 },${ palette.bg & 255 })`,
        color: textColor,
        fontFamily: '"Courier New", monospace',
        fontSize: 12,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        border: `1px solid ${greenColor}`,
        boxShadow: `0 0 12px rgba(${g},${gr2},${gr3},0.10)`
      }}
    >
      <div
        className="os-terminal-screen"
        style={{ flex: 1, overflowY: "auto", padding: "10px 12px", outline: "none" }}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              whiteSpace: "pre",
              marginBottom: 2,
              color:
                line.type === "error"
                  ? `rgb(255,77,46)`
                  : line.type === "system"
                    ? `rgb(${ (palette.cyan >> 16) & 255 },${ (palette.cyan >> 8) & 255 },${ palette.cyan & 255 })`
                    : line.type === "prompt"
                      ? greenColor
                      : textColor,
              textShadow: line.type === "prompt" ? `0 0 6px ${greenColor}` : "none"
            }}
          >
            {line.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div
        className="os-terminal-input"
        style={{
          padding: "6px 12px",
          borderTop: `1px solid ${greenColor}`,
          background: `rgba(${g},${gr2},${gr3},0.08)`
        }}
      >
        <span style={{ color: greenColor, marginRight: 6, textShadow: `0 0 4px ${greenColor}` }}>PANEM OS ›</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck={false}
          style={{
            background: "transparent",
            border: "none",
            color: textColor,
            fontFamily: '"Courier New", monospace',
            fontSize: 12,
            width: "100%",
            outline: "none",
            caretColor: greenColor
          }}
        />
        <span style={{ color: greenColor, fontWeight: "bold" }}>█</span>
      </div>
    </div>
  );
}
