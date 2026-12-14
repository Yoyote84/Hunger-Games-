"use client";

import type { OsNotification, OsColorPalette } from "./types";

interface OsNotificationListProps {
  notifications: OsNotification[];
  palette: OsColorPalette;
  onAction: (notificationId: string) => void;
  onMarkRead: (notificationId: string) => void;
}

/**
 * Liste des notifications Panem OS — coin supérieur droit du bureau.
 * Style 1980s : petites fenêtres phosphore avec titre et corps.
 */
export function OsNotificationList({
  notifications,
  palette,
  onAction,
  onMarkRead
}: OsNotificationListProps) {
  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;
  const borderColor = `rgb(${(palette.border >> 16) & 255},${(palette.border >> 8) & 255},${palette.border & 255})`;
  const textColor = `rgb(${t},${t2},${t3})`;

  const unread = notifications.filter((n) => !n.read);

  if (unread.length === 0) return null;

  return (
    <div
      className="os-notifications"
      style={{
        position: "absolute",
        top: 10,
        right: 10,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        zIndex: 2100,
        pointerEvents: "none"
      }}
    >
      {unread.map((n) => (
        <div
          key={n.id}
          className="os-notification"
          style={{
            position: "relative",
            width: 260,
            background: `rgba(3, 6, 7, 0.92)`,
            border: `1px solid ${borderColor}`,
            color: textColor,
            fontFamily: '"Courier New", monospace',
            fontSize: 10,
            padding: "8px 10px",
            boxShadow: `0 0 10px rgba(${g},${gr2},${gr3},0.15)`,
            pointerEvents: "auto",
            animation: "os-notification-in 0.35s ease-out"
          }}
          onClick={() => onAction(n.id)}
          onContextMenu={(e) => {
            e.preventDefault();
            onMarkRead(n.id);
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
            <strong style={{ color: `rgb(${g},${gr2},${gr3})`, textShadow: `0 0 6px rgba(${g},${gr2},${gr3},0.35)` }}>{n.title}</strong>
            <span style={{ fontSize: 8, color: `rgba(${t},${t2},${t3},0.5)` }}>
              {new Date(n.timestamp).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
          <div style={{ fontSize: 10, lineHeight: 1.3, color: textColor }}>{n.body}</div>
          <div style={{ marginTop: 6, fontSize: 8, color: `rgba(${t},${t2},${t3},0.4)`, textAlign: "right" }}>
            Clic pour agir · clic droit pour marquer lu
          </div>
        </div>
      ))}
    </div>
  );
}
