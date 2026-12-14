"use client";

import { useCallback, useState } from "react";
import { usePanemOsContext } from "../OsContext";
import type { OsColorPalette } from "../types";

interface ExplorerProps {
  bridge?: any;
  window?: any;
  onClose?: () => void;
}

/**
 * Explorateur de fichiers Panem OS — système de fichiers virtuel 1980s.
 * Affiche les fichiers et dossiers du bureau, permet d'ouvrir un document
 * ou de créer/supprimer des fichiers.
 */
export function Explorer({ bridge, window, onClose }: ExplorerProps) {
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

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");

  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;
  const textColor = `rgb(${t},${t2},${t3})`;
  const greenColor = `rgb(${g},${gr2},${gr3})`;
  const borderColor = `rgba(${g},${gr2},${gr3},0.35)`;

  const folders = state.files.filter((f) => f.type === "folder");
  const files = state.files.filter((f) => f.type !== "folder");
  const selected = state.files.find((f) => f.id === selectedId);

  const typeIcons: Record<string, string> = {
    folder: "◧",
    document: "▣",
    image: "◩",
    video: "▣",
    audio: "◧",
    application: "▦",
    system: "⌘"
  };

  const handleCreateFile = useCallback(() => {
    const name = newName.trim();
    if (!name) return;
    actions.createFile({
      name,
      type: "document",
      size: 0,
      parentId: null
    });
    setNewName("");
    actions.notify("EXPLORATEUR", `Fichier "${name}" créé.`, "explorer");
  }, [newName, actions]);

  const handleDelete = useCallback(() => {
    if (!selectedId) return;
    if (!selected) return;
    if (typeof globalThis.confirm === "function" && !globalThis.confirm(`Supprimer "${selected.name}" ?`)) return;
    actions.deleteFile(selectedId);
    setSelectedId(null);
    actions.notify("EXPLORATEUR", "Fichier supprimé.", "explorer");
  }, [selectedId, selected, actions]);

  const handleOpen = useCallback((f: typeof state.files[number]) => {
    if (f.type === "folder") {
      actions.notify("EXPLORATEUR", `Ouverture du dossier "${f.name}".`, "explorer");
      return;
    }
    setSelectedId(f.id);
    if (f.content) {
      actions.notify("EXPLORATEUR", `Contenu de "${f.name}" affiché.`, "explorer");
    } else {
      actions.notify("EXPLORATEUR", `"${f.name}" est vide.`, "explorer");
    }
  }, [actions]);

  return (
    <div
      className="os-explorer"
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
      <div className="os-explorer-toolbar" style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderBottom: `1px solid ${borderColor}`,
        background: `rgba(${g},${gr2},${gr3},0.10)`
      }}>
        <span style={{ color: greenColor, fontWeight: "bold", textShadow: `0 0 6px ${greenColor}` }}>EXPLORATEUR</span>
        <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)` }}>Système de fichiers virtuel PANEM OS</span>
      </div>

      <div className="os-explorer-body" style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar : dossiers */}
        <div className="os-explorer-sidebar" style={{
          width: 200,
          borderRight: `1px solid ${borderColor}`,
          background: `rgba(${g},${gr2},${gr3},0.06)`,
          overflowY: "auto"
        }}>
          <div style={{ padding: "10px 12px", fontSize: 10, color: `rgba(${t},${t2},${t3},0.6)`, textTransform: "uppercase", letterSpacing: 0.1 }}>DOSSIERS</div>
          <div style={{ padding: "0 12px" }}>
            {folders.map((f) => (
              <div
                key={f.id}
                onClick={() => actions.notify("EXPLORATEUR", `Dossier "${f.name}".`, "explorer")}
                style={{
                  padding: "6px 10px",
                  color: textColor,
                  cursor: "pointer",
                  borderLeft: "3px solid transparent",
                  marginBottom: 2,
                  fontSize: 11
                }}
              >
                {typeIcons.folder} {f.name}
              </div>
            ))}
          </div>
        </div>

        {/* Contenu : fichiers */}
        <div className="os-explorer-content" style={{ flex: 1, overflowY: "auto", padding: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 10, color: `rgba(${t},${t2},${t3},0.6)`, textTransform: "uppercase" }}>FICHIERS</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nom du fichier…"
                style={{
                  background: `rgba(${g},${gr2},${gr3},0.10)`,
                  border: `1px solid ${borderColor}`,
                  color: textColor,
                  fontFamily: '"Courier New", monospace',
                  fontSize: 10,
                  padding: "2px 6px",
                  width: 120
                }}
              />
              <button
                onClick={handleCreateFile}
                style={{
                  background: `rgba(${g},${gr2},${gr3},0.20)`,
                  border: `1px solid ${borderColor}`,
                  color: textColor,
                  fontFamily: '"Courier New", monospace',
                  fontSize: 10,
                  padding: "2px 8px",
                  cursor: "pointer"
                }}
              >
                CRÉER
              </button>
            </div>
          </div>

          {files.length === 0 ? (
            <div style={{ padding: "20px", color: `rgba(${t},${t2},${t3},0.5)`, fontSize: 11, textAlign: "center" }}>
              Aucun fichier.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 14 }}>
              {files.map((f) => {
                const isSelected = selectedId === f.id;
                return (
                  <div
                    key={f.id}
                    onClick={() => handleOpen(f)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setSelectedId(f.id);
                    }}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      padding: "10px 8px",
                      border: `1px solid ${isSelected ? greenColor : "transparent"}`,
                      background: isSelected ? `rgba(${g},${gr2},${gr3},0.12)` : "transparent",
                      borderRadius: 2,
                      cursor: "pointer",
                      color: textColor,
                      fontSize: 10,
                      textAlign: "center"
                    }}
                  >
                    <div style={{
                      width: 40,
                      height: 40,
                      border: `1px solid ${borderColor}`,
                      background: `rgba(${g},${gr2},${gr3},0.08)`,
                      borderRadius: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      marginBottom: 6,
                      color: greenColor,
                      textShadow: `0 0 6px ${greenColor}`
                    }}>
                      {typeIcons[f.type] ?? typeIcons.document}
                    </div>
                    <div style={{ fontSize: 10, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</div>
                    <div style={{ fontSize: 8, color: `rgba(${t},${t2},${t3},0.5)`, marginTop: 2 }}>{f.type.toUpperCase()}</div>
                  </div>
                );
              })}
            </div>
          )}

          {selected && (
            <div className="os-explorer-preview" style={{
              marginTop: 14,
              padding: "10px",
              border: `1px solid ${borderColor}`,
              background: `rgba(${g},${gr2},${gr3},0.08)`,
              borderRadius: 2
            }}>
              <div style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.6)`, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.1 }}>APERÇU — {selected.name}</div>
              <div style={{ fontSize: 10, color: textColor, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
                {selected.content ?? "(contenu vide)"}
              </div>
              <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                <button
                  onClick={handleDelete}
                  disabled={!selectedId}
                  style={{
                    background: "transparent",
                    border: `1px solid rgb(255,77,46)`,
                    color: "rgb(255,77,46)",
                    fontFamily: '"Courier New", monospace',
                    fontSize: 10,
                    padding: "2px 8px",
                    cursor: selectedId ? "pointer" : "not-allowed",
                    opacity: selectedId ? 1 : 0.5
                  }}
                >
                  SUPPRIMER
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
