"use client";

import { useEffect, useRef } from "react";
import type { OsColorPalette, OsTheme } from "./types";

/**
 * Fond du bureau PANEM OS.
 * Géométrie orbitale, anneaux de mesure et accents métalliques :
 * un instrument de supervision du Capitole plutôt qu'une grille synthwave.
 * Le canvas reste décoratif et n'intercepte jamais les interactions.
 */
interface OsWallpaperProps {
  palette: OsColorPalette;
  theme: OsTheme;
}

export function OsWallpaper({ palette, theme }: OsWallpaperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const color = (value: number) =>
      "rgb(" + ((value >> 16) & 255) + "," + ((value >> 8) & 255) + "," + (value & 255) + ")";
    const alphaColor = (value: number, alpha: number) =>
      "rgba(" + ((value >> 16) & 255) + "," + ((value >> 8) & 255) + "," + (value & 255) + "," + alpha + ")";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dust = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: Math.random() * 1.1 + 0.25,
      phase: Math.random() * Math.PI * 2
    }));

    let animationFrame = 0;
    let elapsed = 0;

    const draw = () => {
      const ctx = context;
      const width = canvas.width;
      const height = canvas.height;
      if (!width || !height) return;

      const gold = palette.amber;
      const accent = palette.green;
      const pale = palette.text;
      const cyan = palette.cyan;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color(palette.bg);
      ctx.fillRect(0, 0, width, height);

      // Halo discret, comme une lumière réfléchie sur une plaque laquée.
      const atmosphere = ctx.createRadialGradient(
        width * 0.72, height * 0.46, 0,
        width * 0.72, height * 0.46, Math.max(width, height) * 0.82
      );
      atmosphere.addColorStop(0, alphaColor(gold, 0.11));
      atmosphere.addColorStop(0.42, alphaColor(palette.panelRaised, 0.34));
      atmosphere.addColorStop(1, alphaColor(palette.bg, 0));
      ctx.fillStyle = atmosphere;
      ctx.fillRect(0, 0, width, height);

      // Trame technique très fine : repères d'instrumentation, pas de grille arcade.
      ctx.lineWidth = 1;
      ctx.strokeStyle = alphaColor(cyan, 0.075);
      const grid = Math.max(28, Math.round(width / 22));
      for (let x = grid; x < width; x += grid) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = grid; y < height; y += grid) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Grand cadran orbital placé à droite pour laisser respirer les icônes.
      const centerX = width * 0.72;
      const centerY = height * 0.54;
      const radius = Math.min(width, height) * 0.295;

      ctx.save();
      ctx.translate(centerX, centerY);

      [0.48, 0.66, 0.84, 1].forEach((scale, index) => {
        ctx.beginPath();
        ctx.arc(0, 0, radius * scale, 0, Math.PI * 2);
        ctx.strokeStyle = alphaColor(index === 3 ? gold : accent, index === 3 ? 0.25 : 0.17);
        ctx.lineWidth = index === 3 ? 1.15 : 0.8;
        ctx.stroke();
      });

      // Graduation circulaire inspirée des instruments de navigation.
      for (let tick = 0; tick < 60; tick += 1) {
        const angle = (tick / 60) * Math.PI * 2 - Math.PI / 2;
        const major = tick % 5 === 0;
        const inner = radius * (major ? 0.91 : 0.96);
        const outer = radius * 1.015;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
        ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
        ctx.strokeStyle = alphaColor(major ? gold : pale, major ? 0.7 : 0.24);
        ctx.lineWidth = major ? 1.15 : 0.65;
        ctx.stroke();
      }

      // Arc de balayage lent et lumineux.
      const sweep = elapsed * 0.11 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.84, sweep - 0.32, sweep + 0.32);
      ctx.strokeStyle = alphaColor(cyan, 0.52);
      ctx.lineWidth = Math.max(1, radius * 0.012);
      ctx.shadowColor = color(cyan);
      ctx.shadowBlur = 9;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweep) * radius * 0.84, Math.sin(sweep) * radius * 0.84);
      ctx.strokeStyle = alphaColor(gold, 0.4);
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Emblème géométrique original : étoile radiale dans un double anneau.
      const innerRadius = radius * 0.19;
      const outerRadius = radius * 0.3;
      ctx.beginPath();
      for (let point = 0; point < 16; point += 1) {
        const angle = (point / 16) * Math.PI * 2 - Math.PI / 2;
        const r = point % 2 === 0 ? outerRadius : innerRadius;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (point === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = alphaColor(gold, 0.54);
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.075, 0, Math.PI * 2);
      ctx.fillStyle = alphaColor(pale, 0.65);
      ctx.fill();

      // Marqueurs de données discrets autour du cadran.
      for (let marker = 0; marker < 12; marker += 1) {
        const angle = (marker / 12) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * radius * 0.73;
        const y = Math.sin(angle) * radius * 0.73;
        ctx.fillStyle = alphaColor(marker % 3 === 0 ? gold : accent, 0.56);
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
      ctx.restore();

      // Repères horizontaux et petits points de poussière.
      const scanY = ((elapsed * 13) % Math.max(height, 1));
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(width, scanY);
      ctx.strokeStyle = alphaColor(gold, 0.12);
      ctx.lineWidth = 1;
      ctx.stroke();

      dust.forEach((particle) => {
        const pulse = 0.18 + Math.abs(Math.sin(elapsed * 0.35 + particle.phase)) * 0.3;
        ctx.beginPath();
        ctx.arc(particle.x * width, particle.y * height, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = alphaColor(pale, pulse);
        ctx.fill();
      });

      // Sol filaire en perspective : langage des consoles de surveillance analogiques.
      ctx.save();
      const horizonY=height*.68, horizonX=width*.5;
      ctx.strokeStyle=alphaColor(accent,.22); ctx.lineWidth=.8;
      for(let ray=0;ray<=16;ray++){const edgeX=ray/16*width;ctx.beginPath();ctx.moveTo(horizonX,horizonY);ctx.lineTo(edgeX,height);ctx.stroke();}
      for(let band=0;band<11;band++){const progress=(band+1)/11,y=horizonY+Math.pow(progress,2)*(height-horizonY);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke();}
      ctx.restore();
      // Balayage CRT fin, visible sans masquer les éléments de bureau.
      ctx.fillStyle=alphaColor(palette.scanline,.025);
      for(let y=0;y<height;y+=4)ctx.fillRect(0,y,width,1);

      // Vignettage pour conserver la lisibilité des fenêtres.
      const vignette = ctx.createRadialGradient(
        width * 0.5, height * 0.48, Math.min(width, height) * 0.18,
        width * 0.5, height * 0.48, Math.max(width, height) * 0.76
      );
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, alphaColor(palette.bg, 0.48));
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      elapsed += 0.016;
      if (!reducedMotion) animationFrame = window.requestAnimationFrame(draw);
    };

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = Math.max(1, parent?.clientWidth ?? 0);
      canvas.height = Math.max(1, parent?.clientHeight ?? 0);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      draw();
    };

    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, [palette, theme]);

  return (
    <canvas
      ref={canvasRef}
      className="os-wallpaper"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        pointerEvents: "none"
      }}
    />
  );
}
