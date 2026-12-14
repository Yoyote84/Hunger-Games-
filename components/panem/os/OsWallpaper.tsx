"use client";

import { useEffect, useRef } from "react";
import type { OsColorPalette, OsTheme } from "./types";

interface OsWallpaperProps {
  palette: OsColorPalette;
  theme: OsTheme;
}

/**
 * Fond d'écran Panem OS — style 1980s militaire/scientifique.
 * Noir profond, grille tridimensionnelle en fil de fer (phosphore),
 * étoiles animées, légère phosphorescence et scanlines analogiques.
 */
export function OsWallpaper({ palette, theme }: OsWallpaperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const stars = Array.from({ length: 60 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.5 + 0.5,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.002 + 0.001
    }));
    let t = 0;
    let frameId = 0;
    let disposed = false;

    const draw = () => {
      if (disposed) return;
      const w = canvas.width;
      const h = canvas.height;
      if (w > 0 && h > 0) {
        ctx.fillStyle = `rgb(${(palette.bg >> 16) & 255},${(palette.bg >> 8) & 255},${palette.bg & 255})`;
        ctx.fillRect(0, 0, w, h);
        t += 0.01;
        const g = (palette.green >> 16) & 255;
        const gr2 = (palette.green >> 8) & 255;
        const gr3 = palette.green & 255;
        const glowColor = `rgba(${g},${gr2},${gr3},0.35)`;
        const cx = w * 0.5;
        const cy = h * 0.85;
        const rows = 24;
        const cols = Math.ceil(w / 30) + 2;
        ctx.lineWidth = 1;
        for (let r = 0; r <= rows; r++) {
          const progress = r / rows;
          const y = cy - progress * (h * 0.55);
          const scale = 1 + progress * 1.5;
          const offset = Math.sin(t * 0.5 + progress) * 4 * scale;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${g},${gr2},${gr3},${0.12 + progress * 0.25})`;
          ctx.moveTo(cx - w * scale + offset, y);
          ctx.lineTo(cx + w * scale + offset, y);
          ctx.stroke();
        }
        for (let col = -1; col <= cols; col++) {
          const x = cx + (col - cols / 2) * 30;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${g},${gr2},${gr3},0.10)`;
          ctx.moveTo(x, cy);
          ctx.lineTo(x + Math.sin(t * 0.3) * 12, cy - h * 0.55);
          ctx.stroke();
        }
        if (Math.floor(t * 4) % 60 === 0) {
          const scanY = Math.random() * h;
          ctx.beginPath();
          ctx.strokeStyle = glowColor;
          ctx.moveTo(0, scanY);
          ctx.lineTo(w, scanY);
          ctx.stroke();
        }
        ctx.fillStyle = `rgb(${(palette.text >> 16) & 255},${(palette.text >> 8) & 255},${palette.text & 255})`;
        stars.forEach((star) => {
          ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * star.speed + star.twinkle));
          ctx.beginPath();
          ctx.arc(star.x * w, star.y * h, star.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        const gradient = ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.3, Math.max(w, h) * 0.9);
        gradient.addColorStop(0, "rgba(0,0,0,0)");
        gradient.addColorStop(1, `rgba(${(palette.bg >> 16) & 255},${(palette.bg >> 8) & 255},${palette.bg & 255},0.55)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
      }
      frameId = window.requestAnimationFrame(draw);
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const width = parent?.clientWidth ?? 0;
      const height = parent?.clientHeight ?? 0;
      canvas.width = width;
      canvas.height = height;
      if (!frameId) frameId = window.requestAnimationFrame(draw);
    };
    resize();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (canvas.parentElement) observer?.observe(canvas.parentElement);
    window.addEventListener("resize", resize);
    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [palette, theme]);

  return (
    <canvas
      ref={canvasRef}
      className="os-wallpaper"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block"
      }}
    />
  );
}
