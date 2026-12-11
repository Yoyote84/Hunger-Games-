"use client";

import type { ArenaTerrainCell, SimulationState } from "@/lib/model";
import { getArenaTerrainColor } from "@/lib/arena-map";

type Props = {
  simulation: SimulationState;
  mentorDistrict: number | null;
};

type Landmark = {
  id: string;
  label: string;
  symbol: string;
  cell: ArenaTerrainCell;
  kind: "terrain" | "danger";
};

export default function TacticalArenaMap({ simulation, mentorDistrict }: Props) {
  const map = simulation.arena.tacticalMap;
  const viewWidth = 1000;
  const viewHeight = 560;
  const tileWidth = viewWidth / map.width;
  const tileHeight = viewHeight / map.height;
  const livingCount = simulation.roster.filter((entry) => entry.alive).length;
  const peopleById = new Map(simulation.participantTributes.map((tribute) => [tribute.id, tribute]));
  const markers = simulation.roster.map((entry) => {
    const tribute = peopleById.get(entry.tributeId);
    if (!tribute) return null;
    const cellX = Number.isFinite(entry.mapCellX)
      ? Number(entry.mapCellX)
      : Math.round((Number(entry.mapX ?? 50) / 100) * (map.width - 1));
    const cellY = Number.isFinite(entry.mapCellY)
      ? Number(entry.mapCellY)
      : Math.round((Number(entry.mapY ?? 50) / 100) * (map.height - 1));
    return { entry, tribute, x: (cellX + 0.5) * tileWidth, y: (cellY + 0.5) * tileHeight };
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const landmarks: Landmark[] = [];
  const chooseLandmark = (
    id: string,
    label: string,
    symbol: string,
    kind: Landmark["kind"],
    predicate: (cell: ArenaTerrainCell) => boolean,
    score: (cell: ArenaTerrainCell) => number
  ) => {
    const candidates = map.cells.filter(predicate).sort((a, b) => score(b) - score(a));
    const cell = candidates.find((candidate) =>
      landmarks.every((existing) => Math.hypot(existing.cell.x - candidate.x, existing.cell.y - candidate.y) >= 4)
    ) ?? candidates[0];
    if (cell) landmarks.push({ id, label, symbol, cell, kind });
  };
  chooseLandmark("high-ground", "POINT HAUT", "▲", "terrain", (cell) => cell.passable, (cell) => cell.elevation);
  chooseLandmark(
    "water", "POINT D’EAU", "≈", "terrain",
    (cell) => cell.passable && ["stream", "oasis", "pond", "shallow_water"].includes(cell.terrain),
    (cell) => 100 - cell.movementCost
  );
  chooseLandmark(
    "shelter", "ABRI", "⌂", "terrain",
    (cell) => cell.passable && ["cave", "tunnel", "building", "grove", "forest", "canopy"].includes(cell.terrain),
    (cell) => 100 - cell.movementCost
  );
  chooseLandmark(
    "hazard", "ZONE HOSTILE", "!", "danger",
    (cell) => !cell.passable,
    (cell) => Math.hypot(cell.x - map.width / 2, cell.y - map.height / 2)
  );

  const idPrefix = simulation.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "arena";
  const contourLines = Array.from({ length: 8 }, (_, index) => {
    const y = 52 + index * 64;
    const bend = (map.seed % 37) - 18 + index * 3;
    return "M -24 " + (y + bend) +
      " C 120 " + (y - 42 - bend) + " 235 " + (y + 48 + bend) + " 390 " + (y + 4) +
      " S 700 " + (y - 38 + bend) + " 1024 " + (y + 22 - bend);
  });

  return (
    <section className="arena-broadcast-tactical-panel" aria-label="Carte tactique et positions des tributs">
      <header className="arena-tactical-heading">
        <div>
          <span>CARTE TACTIQUE · PANEM / {simulation.arena.biomeName.toLocaleUpperCase("fr")}</span>
          <strong>{simulation.arena.arenaName}</strong>
        </div>
        <div className="arena-tactical-live-count">
          <i />
          <b>{livingCount}/{simulation.roster.length}</b>
          <small>TRIBUTS EN JEU · J{String(simulation.day).padStart(2, "0")}</small>
        </div>
      </header>
      <div className="arena-tactical-surface">
        <svg viewBox="0 0 1000 560" role="img" aria-label={"Carte topographique tactique de " + simulation.arena.arenaName}>
          <defs>
            <linearGradient id={idPrefix + "-map-base"} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#263c30" />
              <stop offset=".52" stopColor="#172c25" />
              <stop offset="1" stopColor="#304333" />
            </linearGradient>
            <radialGradient id={idPrefix + "-map-light"} cx="52%" cy="48%" r="66%">
              <stop offset="0" stopColor="#c0b27a" stopOpacity=".22" />
              <stop offset="1" stopColor="#0d1c19" stopOpacity="0" />
            </radialGradient>
            <filter id={idPrefix + "-terrain-soften"} x="-8%" y="-8%" width="116%" height="116%">
              <feGaussianBlur stdDeviation="13" />
            </filter>
            <pattern id={idPrefix + "-fine-grid"} width="125" height="112" patternUnits="userSpaceOnUse">
              <path d="M125 0H0V112" fill="none" stroke="#d8d1a7" strokeOpacity=".13" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="1000" height="560" fill={"url(#" + idPrefix + "-map-base)"} />
          <g filter={"url(#" + idPrefix + "-terrain-soften)"} opacity=".98">
            {map.cells.map((cell) => (
              <rect
                key={cell.x + ":" + cell.y}
                x={cell.x * tileWidth - 1}
                y={cell.y * tileHeight - 1}
                width={tileWidth + 2}
                height={tileHeight + 2}
                fill={getArenaTerrainColor(cell.terrain)}
                opacity={cell.passable ? .92 : 1}
              />
            ))}
          </g>
          <rect width="1000" height="560" fill={"url(#" + idPrefix + "-map-light)"} />
          <g fill="none" stroke="#d8d5ae" strokeOpacity=".21" strokeWidth="1.5">
            {contourLines.map((path, index) => <path key={index} d={path} />)}
          </g>
          <rect width="1000" height="560" fill={"url(#" + idPrefix + "-fine-grid)"} />
          <g fill="none" stroke="#d8d1a7" strokeOpacity=".38" strokeWidth="2">
            <path d="M18 18H982V542H18Z" />
            <path d="M18 78H31M18 190H31M18 302H31M18 414H31M18 526H31M969 78H982M969 190H982M969 302H982M969 414H982M969 526H982" />
          </g>
          <g fill="#e1d7b6" fillOpacity=".72" fontSize="12" fontFamily="Courier New, monospace" letterSpacing="2">
            <text x="50" y="42">NORD</text>
            <text x="950" y="42" textAnchor="end">SECTEUR {String(map.seed % 100).padStart(2, "0")}</text>
            <text x="50" y="530">PANEM / TOPOGRAPHIE</text>
          </g>
          <g className="arena-tactical-landmarks">
            {landmarks.map((landmark) => {
              const x = (landmark.cell.x + .5) * tileWidth;
              const y = (landmark.cell.y + .5) * tileHeight;
              return (
                <g key={landmark.id} className={"arena-tactical-landmark is-" + landmark.kind} transform={"translate(" + x + " " + y + ")"}>
                  <circle r="13" />
                  <text className="arena-tactical-landmark-symbol" x="0" y="4" textAnchor="middle">{landmark.symbol}</text>
                  <path d="M14 -10H24" />
                  <text className="arena-tactical-landmark-label" x="29" y="-8">{landmark.label}</text>
                </g>
              );
            })}
          </g>
          <g className="arena-tactical-cornucopia" transform="translate(500 280)">
            <circle r="56" />
            <circle r="41" />
            <path d="M-25 12L0 -23L25 12M-18 12H18M-9 -4H9" />
            <text x="0" y="75" textAnchor="middle">CORNUCOPIA</text>
          </g>
          <g className="arena-tactical-tributes">
            {markers.map(({ entry, tribute, x, y }, index) => (
              <g
                key={tribute.id}
                className={
                  "arena-tactical-tribute" +
                  (mentorDistrict !== null && tribute.district === mentorDistrict ? " is-mentor-district" : "") +
                  (!entry.alive ? " is-eliminated" : "")
                }
                transform={"translate(" + x + " " + y + ")"}
                style={{ transitionDelay: (index % 8) * 55 + "ms" }}
              >
                <title>{tribute.name} · District {tribute.district} · {entry.alive ? "En jeu" : "Éliminé"}</title>
                <circle className="arena-tactical-tribute-halo" r="19" />
                <path className="arena-tactical-tribute-shape" d="M0 -15L13 -8L13 8L0 15L-13 8L-13 -8Z" />
                <text x="0" y="3.5" textAnchor="middle">D{String(tribute.district).padStart(2, "0")}</text>
              </g>
            ))}
          </g>
          <g className="arena-tactical-compass" transform="translate(922 105)">
            <circle r="30" />
            <path d="M0 -24L7 0L0 24L-7 0Z" />
            <text x="0" y="-38" textAnchor="middle">N</text>
          </g>
        </svg>
      </div>
      <footer className="arena-tactical-legend">
        <span><i className="is-player" /> NOTRE DISTRICT {mentorDistrict === null ? "—" : String(mentorDistrict).padStart(2, "0")}</span>
        <span><i className="is-others" /> AUTRES DISTRICTS</span>
        <span><i className="is-landmark" /> POINT STRATÉGIQUE</span>
        <span><i className="is-eliminated" /> ÉLIMINÉ</span>
        <small>POSITIONS ACTUALISÉES À CHAQUE TOUR DE JEU</small>
      </footer>
    </section>
  );
}
