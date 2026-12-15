"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { OsWindow, OsColorPalette } from "./types";
import { toCss } from "./types";

interface OsWindowProps {
  window: OsWindow;
  palette: OsColorPalette;
  onClose: () => void;
  onFocus: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (width: number, height: number) => void;
  children: React.ReactNode;
  headerHeight?: number;
  isDesktop?: boolean;
}

/**
 * Une fenêtre Panem OS. Style 1980s militaire/scientifique :
 * bordures géométriques, barre de titre couleur selon le thème,
 * pas d'aspect Windows (pas de coins arrondis excessifs, pas d'aéro).
 */
export function OsWindowComponent({
  window: win,
  palette,
  onClose,
  onFocus,
  onMinimize,
  onMaximize,
  onMove,
  onResize,
  children,
  headerHeight = 28,
  isDesktop = true
}: OsWindowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, left: 0, top: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });

  const focus = useCallback(() => {
    onFocus();
    if (ref.current) ref.current.focus();
  }, [onFocus]);

  useEffect(() => {
    focus();
  }, [win.focused, focus]);

  const handleMouseDown = useCallback(
    (event: React.MouseEvent) => {
      if ((event.target as HTMLElement).closest(".os-window-resize-handle")) return;
      focus();
      setIsDragging(true);
      setDragStart({ x: event.clientX, y: event.clientY, left: win.x, top: win.y });
    },
    [win.x, win.y, focus]
  );

  const handleResizeMouseDown = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      setIsResizing(true);
      setResizeStart({ x: event.clientX, y: event.clientY, width: win.width, height: win.height });
    },
    [win.width, win.height]
  );

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (isDragging) {
        const dx = event.clientX - dragStart.x;
        const dy = event.clientY - dragStart.y;
        onMove(dragStart.left + dx, dragStart.top + dy);
      }
      if (isResizing) {
        const dx = event.clientX - resizeStart.x;
        const dy = event.clientY - resizeStart.y;
        onResize(resizeStart.width + dx, resizeStart.height + dy);
      }
    },
    [isDragging, isResizing, dragStart, resizeStart, onMove, onResize]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
  }, []);

  useEffect(() => {
    globalThis.addEventListener("mousemove", handleMouseMove);
    globalThis.addEventListener("mouseup", handleMouseUp);
    return () => {
      globalThis.removeEventListener("mousemove", handleMouseMove);
      globalThis.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const style = {
    position: "absolute" as const,
    left: win.x,
    top: win.y,
    width: win.width,
    height: win.height,
    zIndex: win.zIndex,
    maxWidth: "calc(100% - 16px)",
    maxHeight: "calc(100% - 46px)",
    minWidth: 0,
    minHeight: 0,
    boxSizing: "border-box" as const,
    display: win.minimized ? "none" : "flex",
    flexDirection: "column" as const,
    overflow: "hidden"
  };

  const borderCss = toCss(palette.border);
  const textCss = toCss(palette.text);
  const greenCss = toCss(palette.green);
  const amberCss = toCss(palette.amber);
  const cyanCss = toCss(palette.cyan);
  const orangeCss = toCss(palette.orange);

  return (
    <div
      ref={ref}
      className="os-window"
      style={style}
      onMouseDown={handleMouseDown}
      tabIndex={-1}
    >
      {/* Bordure extérieure (cadre géométrique) */}
      <div className="os-window-frame" style={{ borderColor: borderCss }} />
      <div className="os-window-border-top" />
      <div className="os-window-border-bottom" />
      <div className="os-window-border-left" />
      <div className="os-window-border-right" />

      {/* Barre de titre */}
      <div
        className="os-window-titlebar"
        style={{
          background: `rgba(${ (palette.green >> 16) & 255 },${ (palette.green >> 8) & 255 },${ palette.green & 255 },0.15)`,
          borderBottom: `1px solid ${borderCss}`
        }}
        onMouseDown={handleMouseDown}
      >
        <div className="os-window-titlebar-icon" aria-hidden="true">
          ▧
        </div>
        <span className="os-window-title" style={{ color: textCss }}>
          {win.title}
        </span>
        <div className="os-window-controls">
          <button
            className="os-window-control"
            aria-label="Réduire"
            title="Réduire"
            onClick={(e) => { e.stopPropagation(); onMinimize(); }}
            style={{ color: amberCss }}
          >
            −
          </button>
          <button
            className="os-window-control"
            aria-label={win.maximized ? "Restaurer" : "Agrandir"}
            title={win.maximized ? "Restaurer" : "Agrandir"}
            onClick={(e) => { e.stopPropagation(); onMaximize(); }}
            style={{ color: cyanCss }}
          >
            □
          </button>
          <button
            className="os-window-control"
            aria-label="Fermer"
            title="Fermer"
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            style={{ color: orangeCss }}
          >
            ×
          </button>
        </div>
      </div>

      {/* Poignée de redimensionnement (coin bas-droit) */}
      <div
        className="os-window-resize-handle"
        onMouseDown={handleResizeMouseDown}
        style={{
          borderColor: `transparent transparent ${borderCss} ${borderCss}`
        }}
        aria-hidden="true"
      />

      {/* Contenu de la fenêtre */}
      <div className="os-window-content" style={{ color: textCss }}>
        {children}
      </div>

      {/* Ligne de statut bas */}
      <div className="os-window-statusbar">
        <span className="os-window-status" style={{ color: cyanCss }}>
          {win.appId.toUpperCase()} · READY
        </span>
      </div>
    </div>
  );
}
