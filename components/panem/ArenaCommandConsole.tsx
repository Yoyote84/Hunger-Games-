"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";

type SimulationStatus = "idle" | "running" | "finished";
type ConsoleTone = "system" | "input" | "success" | "error";
type ConsoleLine = { id: number; tone: ConsoleTone; text: string };

type Props = {
  status: SimulationStatus;
  canLaunch: boolean;
  canControl: boolean;
  automaticProgression: boolean;
  paused: boolean;
  arenaName: string;
  biomeName: string;
  climate: string;
  weather: string;
  day: number;
  phase: string;
  alive: number;
  total: number;
  events: number;
  onLaunch: () => void;
  onAdvance: () => void;
  onTogglePause: () => void;
};

const COMMANDS = ["help", "status", "scan", "roster", "events", "launch", "next", "pause", "resume", "clear"];

export default function ArenaCommandConsole(props: Props) {
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [lines, setLines] = useState<ConsoleLine[]>([
    { id: 0, tone: "system", text: "PANEM ARENA CONTROL // CANAL 04 INITIALISÉ." },
    { id: 1, tone: "system", text: "Saisir HELP pour afficher les commandes." }
  ]);
  const nextId = useRef(2);

  function write(tone: ConsoleTone, text: string) {
    const id = nextId.current++;
    setLines((current) => [...current, { id, tone, text }].slice(-8));
  }

  function runCommand(raw: string) {
    const command = raw.trim().toLowerCase().split(" ")[0];
    if (!command) return;

    write("input", "HG://ARENA> " + raw.trim());

    switch (command) {
      case "help":
      case "?":
        write("system", "COMMANDES : " + COMMANDS.join(" · ").toUpperCase());
        write("system", "UP/DOWN : HISTORIQUE · CLEAR : EFFACER LES LOGS.");
        break;
      case "status":
        write("success", "ÉTAT : " + (props.status === "idle" ? "PRÉPARATION" : props.status === "running" ? "JEUX EN COURS" : "ÉDITION TERMINÉE"));
        write("system", "J" + String(props.day).padStart(2, "0") + " / " + props.phase.toUpperCase() + " / " + props.alive + "/" + props.total + " VIVANTS.");
        break;
      case "scan":
        write("success", "SCAN : " + (props.status === "idle" ? "12 BIOMES DISPONIBLES" : props.arenaName.toUpperCase()));
        if (props.status !== "idle") write("system", props.biomeName.toUpperCase() + " · " + props.climate.toUpperCase() + " · " + props.weather.toUpperCase());
        break;
      case "roster":
      case "survivants":
        write("system", "REGISTRE : " + props.total + " TRIBUTS · " + props.alive + " ENCORE EN JEU.");
        break;
      case "events":
        write("system", "JOURNAL : " + props.events + " ENTRÉE(S) ENREGISTRÉE(S).");
        break;
      case "launch":
        if (props.status !== "idle") write("error", "REFUS : UNE ÉDITION EST DÉJÀ INITIALISÉE.");
        else if (!props.canControl) write("error", "ACCÈS REFUSÉ : DROITS ORGANISATEUR REQUIS.");
        else if (!props.canLaunch) write("error", "LANCEMENT IMPOSSIBLE : INSCRIPTIONS INCOMPLÈTES.");
        else {
          write("success", "COMMANDE VALIDÉE : INITIALISATION DES JEUX.");
          props.onLaunch();
        }
        break;
      case "next":
      case "suivant":
        if (props.status !== "running") write("error", "AUCUN ÉVÉNEMENT À RÉVÉLER.");
        else if (!props.canControl) write("error", "ACCÈS REFUSÉ : MODE OBSERVATEUR.");
        else {
          write("success", "ÉVÉNEMENT SUIVANT DEMANDÉ.");
          props.onAdvance();
        }
        break;
      case "pause":
      case "resume":
      case "reprendre":
        if (props.status !== "running") write("error", "AUCUNE SIMULATION ACTIVE.");
        else if (!props.canControl) write("error", "ACCÈS REFUSÉ : MODE OBSERVATEUR.");
        else if (!props.automaticProgression) write("error", "PROGRESSION AUTOMATIQUE DÉSACTIVÉE.");
        else if (command === "pause" && !props.paused) {
          props.onTogglePause();
          write("success", "DÉFILEMENT MIS EN PAUSE.");
        } else if (command !== "pause" && props.paused) {
          props.onTogglePause();
          write("success", "DÉFILEMENT RELANCÉ.");
        } else {
          write("system", props.paused ? "DÉFILEMENT DÉJÀ EN PAUSE." : "DÉFILEMENT DÉJÀ ACTIF.");
        }
        break;
      case "clear":
        setLines([]);
        write("system", "JOURNAL EFFACÉ.");
        break;
      default:
        write("error", "COMMANDE INCONNUE : " + command.toUpperCase() + " · SAISIR HELP.");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = value.trim();
    if (!raw) return;
    setHistory((current) => [...current, raw].slice(-30));
    setHistoryIndex(-1);
    setValue("");
    runCommand(raw);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!history.length) return;
      const next = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next] ?? "");
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex < 0) return;
      const next = historyIndex + 1;
      setHistoryIndex(next >= history.length ? -1 : next);
      setValue(next >= history.length ? "" : history[next] ?? "");
    } else if (event.key === "Tab") {
      event.preventDefault();
      const prefix = value.trim().toLowerCase();
      const match = COMMANDS.find((entry) => entry.startsWith(prefix));
      if (match) setValue(match);
    }
  }

  return (
    <section className="arena-terminal-console" aria-label="Console de commandes de l’arène">
      <header className="arena-terminal-console__header">
        <span><i aria-hidden="true" /> TERMINAL / HG-04</span>
        <span>SESSION {props.status === "idle" ? "PRÉPARATION" : props.status === "running" ? "ACTIVE" : "CLOSE"}</span>
      </header>
      <div className="arena-terminal-console__logs" aria-live="polite" aria-relevant="additions">
        {lines.map((line) => <p className={"arena-terminal-console__line is-" + line.tone} key={line.id}>{line.text}</p>)}
      </div>
      <form className="arena-terminal-console__prompt" onSubmit={submit}>
        <label htmlFor="arena-terminal-command">HG://ARENA<span aria-hidden="true">&gt;</span></label>
        <input
          id="arena-terminal-command"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="commande…"
          aria-label="Entrer une commande pour l’arène"
        />
        <button type="submit" disabled={!value.trim()}>EXÉCUTER</button>
      </form>
      <footer className="arena-terminal-console__footer">TAB COMPLÉTER · ↑ ↓ HISTORIQUE · HELP COMMANDES</footer>
    </section>
  );
}
