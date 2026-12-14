"use client";

import { useCallback, useEffect, useState } from "react";
import { usePanemOsContext } from "../OsContext";
import { OS_PALETTES } from "../types";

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
  const palette = OS_PALETTES[state.theme];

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
  const b = (palette.border >> 16) & 255;
  const b2 = (palette.border >> 8) & 255;
  const b3 = palette.border & 255;
  const borderColor = `rgba(${b},${b2},${b3},0.45)`;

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
