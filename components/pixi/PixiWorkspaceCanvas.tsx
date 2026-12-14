"use client";

import "@pixi/layout";
import "@pixi/layout/react";
import "pixi.js/accessibility";

import { getYoga, setYoga, setYogaConfig } from "@pixi/layout";
import { Application, extend } from "@pixi/react";
import { LayoutContainer } from "@pixi/layout/components";
import { loadYoga } from "yoga-layout/load";
import { Container, Graphics, Sprite, Text } from "pixi.js";
import { useEffect, useRef, useState } from "react";
import PixiWorkspaceScene from "./scenes/PixiWorkspaceScene";
import { palette, type Props } from "./scenes/PixiWorkspaceShared";

extend({ Container, Graphics, LayoutContainer, Sprite, Text });

/*
 * @pixi/layout charge Yoga de façon asynchrone depuis sa version 3.2. La scène
 * React peut être montée avant la fin de ce chargement, et LayoutContainer
 * échoue alors avec « Cannot read properties of undefined (reading 'Node') ».
 * On attend donc que Yoga soit disponible avant de monter l'Application.
 */
let yogaLoader: Promise<void> | null = null;

function loadYogaOnce(): Promise<void> {
  if (getYoga()) return Promise.resolve();

  if (!yogaLoader) {
    yogaLoader = loadYoga().then((yoga) => {
      if (!getYoga()) {
        setYoga(yoga);
        setYogaConfig(yoga.Config.create());
      }
    });
  }

  return yogaLoader;
}

function useYogaReady(): boolean {
  const [ready, setReady] = useState(() => Boolean(getYoga()));

  useEffect(() => {
    if (ready) return;

    let active = true;
    loadYogaOnce()
      .then(() => {
        if (active) setReady(true);
      })
      .catch((error) => {
        console.error("Impossible de préparer le moteur de mise en page PixiJS.", error);
      });

    return () => {
      active = false;
    };
  }, [ready]);

  return ready;
}


export default function PixiWorkspaceCanvas(props: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const yogaReady = useYogaReady();

  if (!yogaReady) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          minHeight: "100%",
          display: "grid",
          placeItems: "center",
          color: "#e6dcc2",
          background: "#20291f",
          fontFamily: "Georgia, serif"
        }}
      >
        Préparation de l’interface…
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      data-pixi-workspace={props.activeTab}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: "100%",
        overflow: "hidden",
        background: "#20291f"
      }}
    >
      <Application
        resizeTo={hostRef}
        background={palette.oliveDeep}
        antialias
        autoDensity
        resolution={1}
        preference="webgl"
        powerPreference="high-performance"
      >
        <PixiWorkspaceScene {...props} />
      </Application>
    </div>
  );
}
