"use client";

import { useCallback, useEffect, useRef } from "react";
import { Container, Graphics, Rectangle } from "pixi.js";

export type PanemCommandTone = "olive" | "paper" | "burgundy";

export type PanemCommandTileProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  code: string;
  title: string;
  detail: string;
  onPress: () => void;
  tone?: PanemCommandTone;
};

export function PanemCommandTile({
  x, y, width, height, code, title, detail, onPress, tone = "olive"
}: PanemCommandTileProps) {
  const ref = useRef<Container>(null);
  const callbackRef = useRef(onPress);
  callbackRef.current = onPress;

  const colors = tone === "paper"
    ? { fill: 0xd9cfb7, ink: 0x292a22, line: 0x9d8456, led: 0x71835a }
    : tone === "burgundy"
      ? { fill: 0x512d2d, ink: 0xf2e8d2, line: 0xc3a36a, led: 0xd29b58 }
      : { fill: 0x263329, ink: 0xeee4ce, line: 0xa88e5d, led: 0x8eaa78 };

  const draw = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, width, height).fill({ color: colors.fill });
    g.rect(0.5, 0.5, width - 1, height - 1).stroke({ color: colors.line, width: 1.5 });
    g.rect(4, 4, width - 8, height - 8).stroke({ color: colors.line, alpha: 0.34, width: 1 });
    g.circle(12, 12, 3).fill({ color: colors.led });
    g.circle(width - 12, 12, 2).fill({ color: colors.line, alpha: 0.75 });
    g.rect(8, height - 5, width - 16, 2).fill({ color: colors.line, alpha: 0.7 });
  }, [colors.fill, colors.led, colors.line, height, width]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.eventMode = "static";
    node.cursor = "pointer";
    node.hitArea = new Rectangle(0, 0, width, height);
    node.accessible = true;
    node.accessibleType = "button";
    node.accessibleTitle = title;
    const handleTap = () => callbackRef.current();
    node.on("pointertap", handleTap);
    return () => node.off("pointertap", handleTap);
  }, [height, title, width]);

  const titleSize = Math.max(9, Math.min(15, width * 0.075));
  const detailSize = Math.max(8, Math.min(11, width * 0.052));

  return (
    <pixiContainer ref={ref} x={x} y={y} eventMode="static">
      <pixiGraphics draw={draw} />
      <pixiText
        text={code}
        x={width - 27}
        y={7}
        style={{ fontFamily: "Courier New", fontSize: 8, fill: colors.ink, alpha: 0.7 }}
      />
      <pixiText
        text={title}
        x={10}
        y={Math.max(14, height * 0.27)}
        style={{ fontFamily: "Georgia", fontSize: titleSize, fontWeight: "bold", fill: colors.ink }}
      />
      {height >= 44 && detail ? (
        <pixiText
          text={detail}
          x={10}
          y={Math.max(30, height * 0.60)}
          style={{ fontFamily: "Courier New", fontSize: detailSize, fill: colors.ink, alpha: 0.84 }}
        />
      ) : null}
    </pixiContainer>
  );
}

export function PanemOsPanel({
  x, y, width, height, title, detail, tone = "paper"
}: {
  x: number; y: number; width: number; height: number;
  title: string; detail: string; tone?: "paper" | "dark";
}) {
  const fill = tone === "paper" ? 0xe2d8c2 : 0x263329;
  const ink = tone === "paper" ? 0x272920 : 0xf0e7d2;
  const muted = tone === "paper" ? 0x675f4b : 0xc4b795;
  const draw = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, width, height).fill({ color: fill });
    g.rect(0.5, 0.5, width - 1, height - 1).stroke({ color: 0xb69b67, width: 1.5 });
    g.rect(5, 5, width - 10, height - 10).stroke({ color: 0x796b4b, alpha: 0.35, width: 1 });
    g.rect(0, 0, width, 6).fill({ color: 0x987b4d });
    g.circle(10, 13, 2.5).fill({ color: 0x8eaa78 });
    g.circle(width - 10, 13, 2.5).fill({ color: 0xb69b67 });
  }, [fill, height, width]);

  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      <pixiText
        text={title}
        x={13}
        y={18}
        style={{ fontFamily: "Georgia", fontSize: Math.max(12, Math.min(21, width * 0.045)), fontWeight: "bold", fill: ink }}
      />
      <pixiText
        text={detail}
        x={13}
        y={Math.max(42, height * 0.48)}
        style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(13, width * 0.027)), fill: muted }}
      />
    </pixiContainer>
  );
}

export function drawPanemOsFrame(g: Graphics, width: number, height: number) {
  g.clear();
  g.rect(0, 0, width, height).fill({ color: 0x1b251e });
  g.rect(0, 0, width, 54).fill({ color: 0x30372e });
  g.rect(0, 53, width, 2).fill({ color: 0xb69b67 });
  g.rect(0, height - 24, width, 24).fill({ color: 0x30372e });
  g.rect(0, height - 25, width, 1).fill({ color: 0xb69b67 });
  g.rect(8, 8, width - 16, height - 16).stroke({ color: 0x8f7a53, alpha: 0.72, width: 1 });
  for (let x = 14; x < width - 12; x += 24) {
    g.rect(x, 8, 1, 38).fill({ color: 0xffffff, alpha: 0.025 });
  }
}
