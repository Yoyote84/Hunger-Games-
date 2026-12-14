"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import HungerGamesApp from "@/components/HungerGamesApp";
import { getPanemPcScale } from "./pc-layout";
import styles from "./pc.module.css";

export default function PCGame() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let animationFrame = 0;

    const updateScale = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);

      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;

        const stageRect = stage.getBoundingClientRect();
        const root = document.documentElement;

        // Le conteneur PC est la référence : ne pas mélanger plusieurs viewports
        // avec Math.max, ce qui ferait déborder le châssis dans certaines fenêtres.
        const width = stage.clientWidth || stageRect.width || root.clientWidth || window.innerWidth;
        const height = stage.clientHeight || stageRect.height || root.clientHeight || window.innerHeight;
        if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;

        const nextScale = getPanemPcScale(width, height);
        setScale((current) => (
          Math.abs(current - nextScale) < 0.001 ? current : nextScale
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
        "--panem-pc-scale": scale
      } as CSSProperties}
      data-panem-pc-scale={scale.toFixed(3)}
    >
      <HungerGamesApp edition="pc" />
    </div>
  );
}
