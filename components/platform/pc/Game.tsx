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

    const updateScale = () => {
      const { width, height } = stage.getBoundingClientRect();
      const nextScale = getPanemPcScale(width, height);
      setScale((current) => (
        Math.abs(current - nextScale) < 0.001 ? current : nextScale
      ));
    };

    updateScale();

    const observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(updateScale)
      : null;

    observer?.observe(stage);
    window.addEventListener("resize", updateScale);
    window.visualViewport?.addEventListener("resize", updateScale);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateScale);
      window.visualViewport?.removeEventListener("resize", updateScale);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className={styles.scope}
      style={{ "--panem-pc-scale": scale } as CSSProperties}
      data-panem-pc-scale={scale.toFixed(3)}
    >
      <HungerGamesApp edition="pc" />
    </div>
  );
}
