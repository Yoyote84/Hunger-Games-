"use client";

import { useCallback, useEffect, useState } from "react";
import { usePanemOsContext } from "../OsContext";
import type { OsColorPalette } from "../types";

interface ArchivesProps {
  bridge?: any;
  window?: any;
  onClose?: () => void;
}

/**
 * Archives Panem OS — éditions terminées et mémorial.
 * Récupère les données via le pont GameBridge (game.completedEditions, game.memorial).
 */
export function Archives({ bridge, window, onClose }: ArchivesProps) {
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

  const [editions, setEditions] = useState<Array<any>>([]);
  const [memorial, setMemorial] = useState<Array<any>>([]);
  const [activeTab, setActiveTab] = useState<"editions" | "memorial">("editions");

  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;
  const textColor = `rgb(${t},${t2},${t3})`;
  const greenColor = `rgb(${g},${gr2},${gr3})`;
  const borderColor = `rgba(${g},${gr2},${gr3},0.35)`;

  useEffect(() => {
    if (!bridge?.game) return;
    const game = bridge.game;
    setEditions(Array.isArray(game.completedEditions) ? game.completedEditions : []);
    setMemorial(Array.isArray(game.memorial) ? game.memorial : []);
  }, [bridge]);

  const handleLoadEdition = useCallback((edition: any) => {
    actions.notify("ARCHIVES", `Édition chargée : ${edition.id ?? "inconnue"}.`, "archives");
    if (bridge?.navigateTo) bridge.navigateTo("dashboard");
  }, [actions, bridge]);

  const items = activeTab === "editions" ? editions : memorial;

  return (
    <div
      className="os-archives"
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
      <div className="os-archives-header" style={{
        padding: "10px 12px",
        borderBottom: `1px solid ${borderColor}`,
        background: `rgba(${g},${gr2},${gr3},0.10)`
      }}>
        <span style={{ color: greenColor, fontWeight: "bold", textShadow: `0 0 6px ${greenColor}` }}>ARCHIVES</span>
        <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)`, marginLeft: 10 }}>Chroniques des éditions terminées</span>
      </div>

      <div className="os-archives-body" style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {/* Onglets */}
        <div className="os-archives-tabs" style={{
          display: "flex",
          padding: "0 12px",
          borderBottom: `1px solid ${borderColor}`
        }}>
          <button
            onClick={() => setActiveTab("editions")}
            style={{
              padding: "6px 10px",
              background: activeTab === "editions" ? `rgba(${g},${gr2},${gr3},0.20)` : "transparent",
              border: `1px solid ${activeTab === "editions" ? greenColor : "transparent"}`,
              borderBottom: "none",
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
              color: textColor,
              fontFamily: '"Courier New", monospace',
              fontSize: 10,
              cursor: "pointer"
            }}
          >
            ÉDITIONS ({editions.length})
          </button>
          <button
            onClick={() => setActiveTab("memorial")}
            style={{
              padding: "6px 10px",
              background: activeTab === "memorial" ? `rgba(${g},${gr2},${gr3},0.20)` : "transparent",
              border: `1px solid ${activeTab === "memorial" ? greenColor : "transparent"}`,
              borderBottom: "none",
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
              color: textColor,
              fontFamily: '"Courier New", monospace',
              fontSize: 10,
              cursor: "pointer"
            }}
          >
            MÉMORIAL ({memorial.length})
          </button>
        </div>

        <div className="os-archives-list" style={{ flex: 1, overflowY: "auto", padding: "12px" }}>
          {items.length === 0 ? (
            <div style={{ padding: "24px", color: `rgba(${t},${t2},${t3},0.5)`, fontSize: 11, textAlign: "center" }}>
              Aucune archive enregistrée.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {items.map((item, i) => {
                const isEdition = activeTab === "editions";
                const name = isEdition ? (item.id ?? `Édition #${i + 1}`) : (item.tribute?.name ?? "Tribut inconnu");
                const district = isEdition ? item.district : (item.district ?? item.tribute?.district);
                const day = isEdition ? item.day : (item.day ?? 0);
                const status = isEdition ? (item.status ?? "terminée") : "commémoré";
                const date = item.recordedAt ?? item.createdAt ?? "";
                const dateStr = date ? new Date(date).toLocaleDateString("fr-FR") : "—";
                return (
                  <div
                    key={item.id ?? i}
                    onClick={() => {
                      if (isEdition) handleLoadEdition(item);
                    }}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px",
                      border: `1px solid ${borderColor}`,
                      background: `rgba(${g},${gr2},${gr3},0.06)`,
                      borderRadius: 2,
                      cursor: isEdition ? "pointer" : "default",
                      color: textColor,
                      fontSize: 10
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: "bold", color: greenColor, marginBottom: 2 }}>{name}</div>
                      <div style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.6)` }}>
                        District {district} · Jour {day} · Statut : {status} · {dateStr}
                      </div>
                    </div>
                    <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)` }}>{isEdition ? "▸ CHARGER" : "▸ VOIR"}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
