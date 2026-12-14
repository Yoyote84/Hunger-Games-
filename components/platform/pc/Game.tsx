"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import HungerGamesApp from "@/components/HungerGamesApp";
import { getPanemPcScale } from "./pc-layout";
import styles from "./pc.module.css";

export default function PCGame() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState({ sx: 1, sy: 1 });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let animationFrame = 0;

    const updateScale = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);

      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;

        const visualViewport = window.visualViewport;
        const stageRect = stage.getBoundingClientRect();
        const root = document.documentElement;

        // Le châssis doit remplir la plus grande zone réellement visible,
        // qu'elle vienne du conteneur, du viewport CSS ou du visual viewport.
        const availableWidths = [
          stage.clientWidth || stageRect.width,
          root.clientWidth,
          window.innerWidth,
          visualViewport?.width ?? 0
        ].filter((value) => Number.isFinite(value) && value > 0);

        const availableHeights = [
          stage.clientHeight || stageRect.height,
          root.clientHeight,
          window.innerHeight,
          visualViewport?.height ?? 0
        ].filter((value) => Number.isFinite(value) && value > 0);

        if (!availableWidths.length || !availableHeights.length) return;

        const width = Math.max(...availableWidths);
        const height = Math.max(...availableHeights);
        const nextScale = getPanemPcScale(width, height);

        setScale((current) => (
          Math.abs(current.sx - nextScale.sx) < 0.001 &&
          Math.abs(current.sy - nextScale.sy) < 0.001
            ? current
            : nextScale
        ));
      });
    };

    updateScale();

    const observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(updateScale)
      : null;

    observer?.observe(stage);
    window.addEventListener("resize", updateScale);
    window.addEventListener("orientationchange", updateScale);
    window.addEventListener("pageshow", updateScale);
    window.visualViewport?.addEventListener("resize", updateScale);

    return () => {
      observer?.disconnect();
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", updateScale);
      window.removeEventListener("orientationchange", updateScale);
      window.removeEventListener("pageshow", updateScale);
      window.visualViewport?.removeEventListener("resize", updateScale);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className={styles.scope}
      style={{
        "--panem-pc-scale-x": scale.sx,
        "--panem-pc-scale-y": scale.sy
      } as CSSProperties}
      data-panem-pc-scale-x={scale.sx.toFixed(3)}
      data-panem-pc-scale-y={scale.sy.toFixed(3)}
    >
      <HungerGamesApp edition="pc" />
    </div>
  );
}
