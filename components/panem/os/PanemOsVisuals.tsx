"use client";
import { useCallback, useEffect, useRef } from "react";
import { Container, Graphics, Rectangle } from "pixi.js";
export type PanemAppProfile = "system" | "mentor" | "network" | "archive" | "sponsor" | "workshop";
export type PanemCommandTone = "olive" | "paper" | "burgundy" | "amber" | "cyan" | "violet";
export type PanemCommandTileProps = { x:number; y:number; width:number; height:number; code:string; title:string; detail:string; onPress:()=>void; tone?:PanemCommandTone };

/** Tuile d'application façon icône de logiciel sur terminal des années 80. */
export function PanemCommandTile({x,y,width,height,code,title,detail,onPress,tone="olive"}:PanemCommandTileProps) {
  const ref=useRef<Container>(null);
  const callbackRef=useRef(onPress); callbackRef.current=onPress;
  const colors=tone==="paper" || tone==="olive"
    ? {fill:0x09151a,ink:0xd9ffe9,line:0x55dca1,led:0x62f5a5}
    : tone==="burgundy"
      ? {fill:0x180b13,ink:0xffdce4,line:0xff6d83,led:0xff6d83}
      : tone==="amber"
        ? {fill:0x1b1206,ink:0xffe6aa,line:0xe9b64d,led:0xffd878}
        : tone==="violet"
          ? {fill:0x100b23,ink:0xf0dcff,line:0xc58cff,led:0xff75cf}
          : {fill:0x06121d,ink:0xd7f8ff,line:0x59d9f2,led:0x62f5a5};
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
 x:number;y:number;width:number;height:number;title:string;detail:string;
 tone?:"paper"|"dark"|"amber"|"cyan"|"violet"|"alert";
}) {
  const fill=tone==="amber"?0x171006:tone==="violet"?0x100b20:tone==="alert"?0x190912:tone==="cyan"?0x06121c:tone==="paper"?0x09151a:0x071019;
  const ink=tone==="amber"?0xffe4a0:tone==="violet"?0xe9d5ff:tone==="alert"?0xffdce4:tone==="cyan"?0xd7f8ff:tone==="paper"?0xd9ffe9:0xffd878;
  const muted=tone==="amber"?0xd7b66f:tone==="violet"?0xbda2df:tone==="alert"?0xff9bb0:tone==="cyan"?0x79cde0:tone==="paper"?0x8db7a4:0x59d9f2;
  const accent=tone==="amber"?0xe9b64d:tone==="violet"?0xc58cff:tone==="alert"?0xff6d83:tone==="cyan"?0x59d9f2:tone==="paper"?0x55dca1:0xe9b64d;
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
export function drawPanemOsFrame(g:Graphics,width:number,height:number,profile:PanemAppProfile="system"){
  const theme = {
    system:{bg:0x02060b,top:0x071019,bottom:0x071019,edge:0x55dca1,secondary:0x59d9f2,scan:0x62f5a5},
    mentor:{bg:0x050610,top:0x100a19,bottom:0x0b0814,edge:0xff6d83,secondary:0x59d9f2,scan:0xff8fa8},
    network:{bg:0x020a06,top:0x06170d,bottom:0x06140b,edge:0x62f5a5,secondary:0x59d9f2,scan:0x62f5a5},
    archive:{bg:0x0c0803,top:0x201506,bottom:0x171005,edge:0xe9b64d,secondary:0xffd878,scan:0xe9b64d},
    sponsor:{bg:0x090704,top:0x1b1206,bottom:0x130e06,edge:0xffc857,secondary:0xff6d83,scan:0xe9b64d},
    workshop:{bg:0x080615,top:0x120b27,bottom:0x0d0a1e,edge:0xc58cff,secondary:0x59d9f2,scan:0xff75cf}
  }[profile];
  g.clear();
  g.rect(0,0,width,height).fill({color:theme.bg});
  g.rect(0,0,width,53).fill({color:theme.top});
  g.rect(0,52,width,2).fill({color:theme.edge});
  g.rect(0,height-24,width,24).fill({color:theme.bottom});
  g.rect(0,height-25,width,1).fill({color:theme.secondary});
  g.rect(8,7,width-16,height-14).stroke({color:theme.edge,alpha:.58,width:1});
  for(let x=14;x<width-12;x+=24)g.rect(x,7,1,38).fill({color:theme.secondary,alpha:.055});
  for(let y=58;y<height-27;y+=4)g.rect(9,y,width-18,1).fill({color:theme.scan,alpha:.024});
  if(profile==="mentor"){
    const cx=width-48,cy=Math.max(82,height-92);
    for(const radius of [10,20,30])g.circle(cx,cy,radius).stroke({color:theme.edge,alpha:.18,width:.8});
    g.moveTo(cx-38,cy).lineTo(cx+38,cy).stroke({color:theme.secondary,alpha:.25,width:.8});
    g.moveTo(cx,cy-38).lineTo(cx,cy+38).stroke({color:theme.secondary,alpha:.25,width:.8});
    g.circle(cx,cy,3).fill({color:theme.edge,alpha:.55});
  }else if(profile==="network"){
    const points=[{x:width*.18,y:height*.24},{x:width*.82,y:height*.24},{x:width*.18,y:height*.76},{x:width*.82,y:height*.76}];
    const cx=width*.5,cy=height*.5;
    for(const p of points){
      g.moveTo(cx,cy).lineTo(p.x,p.y).stroke({color:theme.edge,alpha:.10,width:1});
      g.circle(p.x,p.y,3).fill({color:theme.secondary,alpha:.24});
    }
    g.circle(cx,cy,9).stroke({color:theme.edge,alpha:.14,width:1});
  }else if(profile==="archive"){
    g.rect(17,58,1,Math.max(0,height-88)).fill({color:theme.edge,alpha:.28});
    for(let y=68;y<height-34;y+=22){
      g.rect(10,y,12,1).fill({color:theme.edge,alpha:.24});
      g.rect(28,y,width-45,1).fill({color:theme.edge,alpha:.05});
    }
    g.rect(width-61,10,48,30).stroke({color:theme.secondary,alpha:.23,width:1});
    g.rect(width-56,15,38,1).fill({color:theme.secondary,alpha:.24});
    g.rect(width-56,20,30,1).fill({color:theme.secondary,alpha:.18});
  }else if(profile==="sponsor"){
    const baseline=height-38;
    for(let i=0;i<8;i++){
      const barH=9+((i*13)%24);
      const x=width-150+i*15;
      if(x<width-12){
        g.rect(x,baseline-barH,7,barH).fill({color:i%3===0?theme.secondary:theme.edge,alpha:.11});
      }
    }
    g.moveTo(12,61).lineTo(width-12,61).stroke({color:theme.edge,alpha:.12,width:1});
    g.moveTo(12,height-42).lineTo(width-12,height-42).stroke({color:theme.secondary,alpha:.10,width:1});
  }else if(profile==="workshop"){
    for(let x=20;x<width-12;x+=28)g.rect(x,57,1,Math.max(0,height-84)).fill({color:theme.secondary,alpha:.07});
    for(let y=70;y<height-30;y+=28)g.rect(12,y,width-24,1).fill({color:theme.secondary,alpha:.07});
    const marks=[[18,58],[width-18,58],[18,height-28],[width-18,height-28]];
    for(const [x,y] of marks){
      g.moveTo(x-4,y).lineTo(x+4,y).stroke({color:theme.edge,alpha:.45,width:1});
      g.moveTo(x,y-4).lineTo(x,y+4).stroke({color:theme.edge,alpha:.45,width:1});
    }
  }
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
  x, y, width, height, code, name, metadata, selected = false, onPress, profile = "system"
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
  profile?: PanemAppProfile;
}) {
  const ref = useRef<Container>(null);
  const callbackRef = useRef(onPress);
  callbackRef.current = onPress;
  const rowTheme = {
    system:{border:0x59d9f2,selectedFill:0x10272a,normalFill:0x061018,ink:0xd9ffe9,code:0x62f5a5,marker:0xe9b64d},
    mentor:{border:0xff6d83,selectedFill:0x29121f,normalFill:0x100913,ink:0xffe8ed,code:0xff9ab0,marker:0x59d9f2},
    network:{border:0x62f5a5,selectedFill:0x0d2819,normalFill:0x04130b,ink:0xd9ffe9,code:0x62f5a5,marker:0x59d9f2},
    archive:{border:0xe9b64d,selectedFill:0x2a1c08,normalFill:0x160f05,ink:0xffeac0,code:0xffd878,marker:0xe9b64d},
    sponsor:{border:0xffc857,selectedFill:0x2a1b07,normalFill:0x151006,ink:0xffedc4,code:0xffc857,marker:0xff6d83},
    workshop:{border:0xc58cff,selectedFill:0x211638,normalFill:0x100b20,ink:0xf0e5ff,code:0xd2a9ff,marker:0x59d9f2}
  }[profile];
  const border = rowTheme.border;
  const ink = rowTheme.ink;

  const draw = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, width, height).fill({ color: selected ? rowTheme.selectedFill : rowTheme.normalFill });
    g.rect(0.5, 0.5, width - 1, height - 1).stroke({ color: border, alpha: selected ? 0.95 : 0.68, width: 0.85 });
    if (selected) g.rect(1, 1, 3, height - 2).fill({ color: rowTheme.marker });
    g.rect(11, Math.max(8, height * 0.5 - 8), 13, 16).stroke({ color: selected ? rowTheme.code : rowTheme.marker, width: 0.9 });
    g.rect(13, Math.max(7, height * 0.5 - 10), 6, 3).fill({ color: rowTheme.marker });
    g.rect(30, 7, 1, height - 14).fill({ color: border, alpha: 0.36 });
    g.rect(width - 8, 6, 2, 2).fill({ color: selected ? 0xff6d83 : 0x62f5a5 });
  }, [border, height, profile, selected, width]);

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
        style={{ fontFamily: "Courier New", fontSize: Math.max(7, Math.min(9, width * 0.018)), fill: selected ? rowTheme.code : rowTheme.marker }}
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
