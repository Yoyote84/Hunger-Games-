"use client";
import { useCallback, useEffect, useRef } from "react";
import { Container, Graphics, Rectangle } from "pixi.js";
export type PanemCommandTone = "olive" | "paper" | "burgundy";
export type PanemCommandTileProps = { x:number; y:number; width:number; height:number; code:string; title:string; detail:string; onPress:()=>void; tone?:PanemCommandTone };

/** Tuile d'application façon icône de logiciel sur terminal des années 80. */
export function PanemCommandTile({x,y,width,height,code,title,detail,onPress,tone="olive"}:PanemCommandTileProps) {
  const ref=useRef<Container>(null);
  const callbackRef=useRef(onPress); callbackRef.current=onPress;
  const colors=tone==="paper"
    ? {fill:0x09151a,ink:0xd9ffe9,line:0x55dca1,led:0x62f5a5}
    : tone==="burgundy"
      ? {fill:0x180b13,ink:0xffdce4,line:0xff6d83,led:0xff6d83}
      : {fill:0x08131d,ink:0xc8f3ff,line:0x59d9f2,led:0xe9b64d};
  const draw=useCallback((g:Graphics)=>{
    g.clear(); g.rect(0,0,width,height).fill({color:colors.fill});
    g.rect(.5,.5,width-1,height-1).stroke({color:colors.line,width:1.15});
    g.rect(1,1,width-2,3).fill({color:colors.line,alpha:.82});
    g.rect(7,9,7,7).fill({color:colors.led,alpha:.9});
    g.rect(width-16,8,8,8).stroke({color:colors.line,alpha:.9,width:1});
    g.rect(7,height-5,width-14,1).fill({color:colors.line,alpha:.34});
  },[colors.fill,colors.led,colors.line,height,width]);
  useEffect(()=>{
    const node=ref.current; if(!node)return;
    node.eventMode="static"; node.cursor="pointer"; node.hitArea=new Rectangle(0,0,width,height);
    node.accessible = true;
    node.accessibleType = "button";
    node.accessibleTitle = title;
    const handleTap = () => callbackRef.current();
    node.on("pointertap", handleTap);
    return () => { node.off("pointertap", handleTap); };
  },[height,title,width]);
  const titleSize=Math.max(8,Math.min(12,width*.068));
  const detailSize=Math.max(7,Math.min(9,width*.047));
  return <pixiContainer ref={ref} x={x} y={y} eventMode="static">
    <pixiGraphics draw={draw}/>
    <pixiText text={code} x={width-30} y={height>44?20:6} style={{fontFamily:"Courier New",fontSize:8,fill:colors.line}}/>
    <pixiText text={title} x={8} y={height>44?23:Math.max(12,height*.28)} style={{fontFamily:"Courier New",fontSize:titleSize,fontWeight:"bold",fill:colors.ink}}/>
    {height>=44&&detail?<pixiText text={detail} x={8} y={height-17} style={{fontFamily:"Courier New",fontSize:detailSize,fill:colors.line}}/>:null}
  </pixiContainer>;
}

/** Panneau de télémétrie : fond noir, trame cathodique et accent lumineux. */
export function PanemOsPanel({x,y,width,height,title,detail,tone="paper"}:{
 x:number;y:number;width:number;height:number;title:string;detail:string;tone?:"paper"|"dark";
}) {
  const fill=tone==="paper"?0x09151a:0x071019;
  const ink=tone==="paper"?0xd9ffe9:0xffd878;
  const muted=tone==="paper"?0x8db7a4:0x59d9f2;
  const accent=tone==="paper"?0x55dca1:0xe9b64d;
  const draw=useCallback((g:Graphics)=>{
    g.clear();g.rect(0,0,width,height).fill({color:fill});
    g.rect(.5,.5,width-1,height-1).stroke({color:accent,width:1.2});
    g.rect(6,6,width-12,height-12).stroke({color:accent,alpha:.25,width:.8});
    g.rect(0,0,width,3).fill({color:accent});
    for(let scan=12;scan<height-8;scan+=5)g.rect(7,scan,width-14,1).fill({color:accent,alpha:.035});
  },[accent,fill,height,width]);
  return <pixiContainer x={x} y={y}>
    <pixiGraphics draw={draw}/>
    <pixiText text={title} x={12} y={12} style={{fontFamily:"Courier New",fontSize:Math.max(9,Math.min(16,width*.04)),fontWeight:"bold",fill:ink}}/>
    <pixiText text={detail} x={12} y={Math.max(34,height*.29)} style={{fontFamily:"Courier New",fontSize:Math.max(8,Math.min(11,width*.026)),fill:muted}}/>
  </pixiContainer>;
}
export function drawPanemOsFrame(g:Graphics,width:number,height:number){
  g.clear();g.rect(0,0,width,height).fill({color:0x02060b});
  g.rect(0,0,width,53).fill({color:0x071019});g.rect(0,52,width,2).fill({color:0x55dca1});
  g.rect(0,height-24,width,24).fill({color:0x071019});g.rect(0,height-25,width,1).fill({color:0xe9b64d});
  g.rect(8,7,width-16,height-14).stroke({color:0x55dca1,alpha:.52,width:1});
  for(let x=14;x<width-12;x+=24)g.rect(x,7,1,38).fill({color:0x59d9f2,alpha:.045});
  for(let y=58;y<height-27;y+=4)g.rect(9,y,width-18,1).fill({color:0x62f5a5,alpha:.018});
}


/** Vue topographique filaire schématique, inspirée des consoles de cartographie du Capitole. */
export function PanemTerrainPreview({
  x, y, width, height, seed, label
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  seed: number;
  label: string;
}) {
  const draw = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, width, height).fill({ color: 0x02070d });
    g.rect(0.5, 0.5, width - 1, height - 1).stroke({ color: 0x59d9f2, width: 1 });
    g.rect(6, 6, width - 12, height - 12).stroke({ color: 0x55dca1, alpha: 0.18, width: 0.7 });

    const columns = 19;
    const rows = 10;
    const mesh: Array<Array<{ x: number; y: number }>> = [];
    for (let row = 0; row < rows; row += 1) {
      const depth = row / (rows - 1);
      const points: Array<{ x: number; y: number }> = [];
      for (let column = 0; column < columns; column += 1) {
        const across = column / (columns - 1) - 0.5;
        const ridge =
          Math.sin(column * 0.47 + seed * 1.31) * 0.055 +
          Math.cos(column * 0.21 + row * 0.43 + seed * 0.7) * 0.035 +
          Math.sin((column + row) * 0.29 + seed) * 0.022;
        points.push({
          x: width * 0.5 + across * width * (0.3 + depth * 0.64),
          y: height * (0.19 + depth * 0.69) - ridge * height * (1.05 - depth * 0.18)
        });
      }
      mesh.push(points);
    }

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns - 1; column += 1) {
        const from = mesh[row][column];
        const to = mesh[row][column + 1];
        g.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({
          color: row % 3 === 0 ? 0x59d9f2 : 0x62f5a5,
          alpha: row % 3 === 0 ? 0.56 : 0.39,
          width: 0.8
        });
      }
    }

    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows - 1; row += 1) {
        const from = mesh[row][column];
        const to = mesh[row + 1][column];
        g.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({
          color: column % 5 === 0 ? 0xff6d83 : 0x55dca1,
          alpha: column % 5 === 0 ? 0.48 : 0.34,
          width: 0.75
        });
      }
    }

    const center = mesh[Math.floor(rows * 0.42)][Math.floor(columns * 0.5)];
    g.circle(center.x, center.y, 4).stroke({ color: 0xff6d83, alpha: 0.95, width: 1.1 });
    g.moveTo(center.x - 12, center.y).lineTo(center.x + 12, center.y)
      .stroke({ color: 0xe9b64d, alpha: 0.72, width: 0.8 });
    g.moveTo(center.x, center.y - 12).lineTo(center.x, center.y + 12)
      .stroke({ color: 0xe9b64d, alpha: 0.72, width: 0.8 });

    for (let scan = 8; scan < height - 7; scan += 4) {
      g.rect(7, scan, width - 14, 1).fill({ color: 0x62f5a5, alpha: 0.025 });
    }
  }, [height, seed, width]);

  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      <pixiText
        text={"SCHÉMA TOPOGRAPHIQUE · " + label.toUpperCase()}
        x={10}
        y={8}
        style={{ fontFamily: "Courier New", fontSize: Math.max(7, Math.min(10, width * 0.025)), fontWeight: "bold", fill: 0xffd878 }}
      />
    </pixiContainer>
  );
}


/** Ligne de fichier rétro, pour les registres et les archives de PANEM OS. */
export function PanemFileRow({
  x, y, width, height, code, name, metadata, selected = false, onPress
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  code: string;
  name: string;
  metadata: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const ref = useRef<Container>(null);
  const callbackRef = useRef(onPress);
  callbackRef.current = onPress;
  const border = selected ? 0x59d9f2 : 0x245d49;
  const ink = selected ? 0xf0fff7 : 0xd9ffe9;

  const draw = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, width, height).fill({ color: selected ? 0x10272a : 0x061018 });
    g.rect(0.5, 0.5, width - 1, height - 1).stroke({ color: border, alpha: selected ? 0.95 : 0.68, width: 0.85 });
    if (selected) g.rect(1, 1, 3, height - 2).fill({ color: 0xff6d83 });
    g.rect(11, Math.max(8, height * 0.5 - 8), 13, 16).stroke({ color: selected ? 0x59d9f2 : 0x62f5a5, width: 0.9 });
    g.rect(13, Math.max(7, height * 0.5 - 10), 6, 3).fill({ color: 0xe9b64d });
    g.rect(30, 7, 1, height - 14).fill({ color: border, alpha: 0.36 });
    g.rect(width - 8, 6, 2, 2).fill({ color: selected ? 0xff6d83 : 0x62f5a5 });
  }, [border, height, selected, width]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.eventMode = "static";
    node.cursor = "pointer";
    node.hitArea = new Rectangle(0, 0, width, height);
    node.accessible = true;
    node.accessibleType = "button";
    node.accessibleTitle = name + " · " + metadata;
    const handleTap = () => callbackRef.current();
    node.on("pointertap", handleTap);
    return () => { node.off("pointertap", handleTap); };
  }, [height, metadata, name, width]);

  return (
    <pixiContainer ref={ref} x={x} y={y} eventMode="static">
      <pixiGraphics draw={draw} />
      <pixiText
        text={code}
        x={38}
        y={Math.max(4, height * 0.15)}
        style={{ fontFamily: "Courier New", fontSize: Math.max(7, Math.min(9, width * 0.018)), fill: selected ? 0x59d9f2 : 0xe9b64d }}
      />
      <pixiText
        text={name.toUpperCase()}
        x={38}
        y={Math.max(14, height * 0.36)}
        style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(12, width * 0.025)), fontWeight: "bold", fill: ink }}
      />
      <pixiText
        text={metadata.toUpperCase()}
        x={38}
        y={Math.max(27, height * 0.68)}
        style={{ fontFamily: "Courier New", fontSize: Math.max(7, Math.min(9, width * 0.019)), fill: 0x8db7a4 }}
      />
    </pixiContainer>
  );
}
