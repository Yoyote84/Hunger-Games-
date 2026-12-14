"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePanemOsContext } from "../OsContext";
import type { OsColorPalette } from "../types";

interface MediaProps {
  bridge?: any;
  window?: any;
  onClose?: () => void;
}

/**
 * Lecteur média Panem OS — lit les MP4 et MP3 existants du projet.
 * Vidéo d'intro, son du canon, compte à rebours de l'arène, etc.
 * Les fichiers sont ceux déjà présents dans public/ (aucun média ajouté).
 */
export function Media({ bridge, window, onClose }: MediaProps) {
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

  const [current, setCurrent] = useState<{ id: string; label: string; src: string; type: "video" | "audio" } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;
  const textColor = `rgb(${t},${t2},${t3})`;
  const greenColor = `rgb(${g},${gr2},${gr3})`;
  const borderColor = `rgba(${g},${gr2},${gr3},0.35)`;

  const mediaList: Array<{ id: string; label: string; src: string; type: "video" | "audio" }> = [
    { id: "intro-hg", label: "INTRO — L'EXPIATION", src: "/media/Intro/Intro_HungerGames.mp4", type: "video" },
    { id: "intro-panem2", label: "INTRO — PANEM 2", src: "/media/Intro/Panem2.mp4", type: "video" },
    { id: "intro-panem3", label: "INTRO — PANEM 3", src: "/media/Intro/Panem3.mp4", type: "video" },
    { id: "lock-mort", label: "VERROUILLAGE — MORT", src: "/media/Pc%20verrouillage/Mort.mp4", type: "video" },
    { id: "lock-mort1", label: "VERROUILLAGE — MORT 1", src: "/media/Pc%20verrouillage/Mort1.mp4", type: "video" },
    { id: "arena-forest", label: "ARÈNE — FORÊT BORÉALE", src: "/media/panem/arena-forest.mp4", type: "video" },
    { id: "crt-static", label: "STATIQUE CRT", src: "/media/panem/crt-static.mp4", type: "video" },
    { id: "canon", label: "SON — CANON (MP3)", src: "/audio/canon/The_Hunger_Games_Canon.mp3", type: "audio" },
    { id: "countdown", label: "SON — COMPTE À REBOURS (MP3)", src: "/audio/arena/hunger-games-countdown.mp3", type: "audio" }
  ];

  const handleSelect = useCallback((m: typeof mediaList[number]) => {
    setCurrent(m);
    setPlaying(false);
    setError(null);
    videoRef.current?.pause();
    audioRef.current?.pause();
  }, []);

  const handlePlayPause = useCallback(() => {
    if (!current) return;
    if (current.type === "video" && videoRef.current) {
      if (playing) videoRef.current.pause();
      else videoRef.current.play().catch(() => setError("Lecture bloquée par le navigateur."));
    }
    if (current.type === "audio" && audioRef.current) {
      if (playing) audioRef.current.pause();
      else audioRef.current.play().catch(() => setError("Lecture bloquée par le navigateur."));
    }
    setPlaying((p) => !p);
  }, [current, playing]);

  const handleStop = useCallback(() => {
    setPlaying(false);
    setCurrentTime(0);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    const a = audioRef.current;
    if (current?.type === "video" && v && playing) {
      v.onloadedmetadata = () => setDuration(v.duration);
      v.ontimeupdate = () => setCurrentTime(v.currentTime);
      v.onended = () => setPlaying(false);
      v.onerror = () => setError("Impossible de lire cette vidéo.");
    }
    if (current?.type === "audio" && a && playing) {
      a.onloadedmetadata = () => setDuration(a.duration);
      a.ontimeupdate = () => setCurrentTime(a.currentTime);
      a.onended = () => setPlaying(false);
      a.onerror = () => setError("Impossible de lire cet audio.");
    }
  }, [current, playing]);

  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className="os-media"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: `rgb(${ (palette.bg >> 16) & 255 },${ (palette.bg >> 8) & 255 },${ palette.bg & 255 })`,
        color: textColor,
        fontFamily: '"Courier New", monospace',
        fontSize: 11,
        border: `1px solid ${borderColor}`,
        boxShadow: `0 0 10px rgba(${g},${gr2},${gr3},0.10)`
      }}
    >
      <div className="os-media-header" style={{
        padding: "10px 12px",
        borderBottom: `1px solid ${borderColor}`,
        background: `rgba(${g},${gr2},${gr3},0.10)`
      }}>
        <span style={{ color: greenColor, fontWeight: "bold", textShadow: `0 0 6px ${greenColor}` }}>LECTEUR MÉDIA</span>
        <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)`, marginLeft: 10 }}>Médias système préservés</span>
      </div>

      <div className="os-media-body" style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Liste des médias disponibles */}
        <div className="os-media-list" style={{
          width: 220,
          borderRight: `1px solid ${borderColor}`,
          background: `rgba(${g},${gr2},${gr3},0.06)`,
          overflowY: "auto"
        }}>
          <div style={{ padding: "10px 12px", fontSize: 10, color: `rgba(${t},${t2},${t3},0.6)`, textTransform: "uppercase", letterSpacing: 0.1 }}>DISPONIBLES</div>
          <div style={{ padding: "0 12px" }}>
            {mediaList.map((m) => {
              const isSelected = current?.id === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleSelect(m)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "6px 10px",
                    background: isSelected ? `rgba(${g},${gr2},${gr3},0.15)` : "transparent",
                    border: `1px solid ${isSelected ? greenColor : "transparent"}`,
                    color: textColor,
                    fontFamily: '"Courier New", monospace',
                    fontSize: 10,
                    cursor: "pointer",
                    marginBottom: 3,
                    borderRadius: 2,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <span title={m.label} style={{ fontSize: 10, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 150 }}>{m.label}</span>
                  <span style={{ fontSize: 8, color: `rgba(${t},${t2},${t3},0.4)` }}>{m.type === "video" ? "MP4" : "MP3"}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lecteur */}
        <div className="os-media-player" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", padding: "12px" }}>
          {error ? (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "rgb(255,77,46)", fontSize: 11 }}>
              ERREUR : {error}
            </div>
          ) : current ? current.type === "video" ? (
            <>
              <div className="os-media-video" style={{ flex: 1, background: "#000", border: `1px solid ${borderColor}`, borderRadius: 2, overflow: "hidden", position: "relative" }}>
                <video
                  ref={videoRef}
                  src={current.src}
                  autoPlay={playing}
                  playsInline
                  muted={!state.soundEnabled}
                  style={{ width: "100%", height: "100%", display: "block" }}
                />
                {!playing && (
                  <div
                    onClick={handlePlayPause}
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "rgba(0,0,0,0.6)",
                      color: textColor,
                      fontSize: 11,
                      cursor: "pointer"
                    }}
                  >
                    ▶ {current.label}
                  </div>
                )}
              </div>
              <div className="os-media-controls" style={{
                marginTop: 10,
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px",
                background: `rgba(${g},${gr2},${gr3},0.08)`,
                border: `1px solid ${borderColor}`,
                borderRadius: 2
              }}>
                <button onClick={handleStop} style={{ padding: "4px 8px", background: "transparent", border: `1px solid ${borderColor}`, color: textColor, fontFamily: '"Courier New", monospace', fontSize: 10, cursor: "pointer" }}>STOP</button>
                <button onClick={handlePlayPause} style={{ padding: "4px 10px", background: `rgba(${g},${gr2},${gr3},0.20)`, border: `1px solid ${borderColor}`, color: textColor, fontFamily: '"Courier New", monospace', fontSize: 10, cursor: "pointer" }}>
                  {playing ? "⏸ PAUSE" : "▶ LIRE"}
                </button>
                <div style={{ flex: 1, height: 4, background: `rgba(${g},${gr2},${gr3},0.20)`, borderRadius: 2, cursor: "pointer" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: greenColor, borderRadius: 2 }} />
                </div>
                <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.7)`, minWidth: 40 }}>{fmt(currentTime)} / {fmt(duration)}</span>
              </div>
            </>
          ) : (
            <>
              <div className="os-media-audio" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: `rgba(${g},${gr2},${gr3},0.06)`, border: `1px solid ${borderColor}`, borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>{current.type === "audio" ? "🔊" : "▶"}</div>
                <div style={{ fontWeight: "bold", color: greenColor, textShadow: `0 0 8px ${greenColor}`, marginBottom: 6 }}>{current.label}</div>
                <div style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.6)` }}>{current.src}</div>
              </div>
              <div className="os-media-controls" style={{
                marginTop: 14,
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px",
                background: `rgba(${g},${gr2},${gr3},0.08)`,
                border: `1px solid ${borderColor}`,
                borderRadius: 2
              }}>
                <button onClick={handleStop} style={{ padding: "4px 8px", background: "transparent", border: `1px solid ${borderColor}`, color: textColor, fontFamily: '"Courier New", monospace', fontSize: 10, cursor: "pointer" }}>STOP</button>
                <button onClick={handlePlayPause} style={{ padding: "4px 10px", background: `rgba(${g},${gr2},${gr3},0.20)`, border: `1px solid ${borderColor}`, color: textColor, fontFamily: '"Courier New", monospace', fontSize: 10, cursor: "pointer" }}>
                  {playing ? "⏸ PAUSE" : "▶ LIRE"}
                </button>
                <div style={{ flex: 1, height: 4, background: `rgba(${g},${gr2},${gr3},0.20)`, borderRadius: 2, cursor: "pointer" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: greenColor, borderRadius: 2 }} />
                </div>
                <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.7)`, minWidth: 40 }}>{fmt(currentTime)} / {fmt(duration)}</span>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: `rgba(${t},${t2},${t3},0.5)`, fontSize: 11 }}>
              Sélectionnez un média à gauche.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
