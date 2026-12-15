"use client";
import type { Props as WorkspaceProps, WorkspaceTab } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";
type PanemCommandCenterProps=Pick<WorkspaceProps,"game"|"gameMode"|"onNavigate">&{width:number;height:number};

/** CENTRE DE COMMANDEMENT — Bureau de supervision du Capitole : télémétrie, carte tactique et lanceurs natifs. */
export default function PanemCommandCenter({width,height,game,gameMode,onNavigate}:PanemCommandCenterProps){
 const safeWidth=Math.max(1,width),safeHeight=Math.max(1,height),mobile=safeWidth<620;
 const activeSimulation=game.simulation?.status==="running"?game.simulation:game.creativeSimulation?.status==="running"?game.creativeSimulation:null;
 const editionIsFinished=!activeSimulation&&(game.simulation?.status==="finished"||game.creativeSimulation?.status==="finished");
 const hasSavedEdition=Boolean(game.simulation||game.creativeSimulation);
 const tributeCount=game.tributes.length+game.unassignedTributes.length;
 const archiveCount=game.completedEditions?.length??0;
 const primaryLabel=activeSimulation?"REPRENDRE LE DIRECT":editionIsFinished?"PRÉPARER LA PROCHAINE ÉDITION":"OUVRIR LA PRÉPARATION";
 const primaryAction=activeSimulation?()=>onNavigate("simulation"):()=>onNavigate("dashboard");
 const editionStatus=activeSimulation
  ?"DIFFUSION ACTIVE · JOUR "+activeSimulation.day+" · "+activeSimulation.phase.toUpperCase()
  :editionIsFinished?"DERNIÈRE ÉDITION CLÔTURÉE · ARCHIVES DISPONIBLES"
  :hasSavedEdition?"SESSION LOCALE RESTAURABLE · REGISTRES PRÉSERVÉS":"AUCUNE ÉDITION EN COURS · SYSTÈME EN VEILLE";
 const nav:Array<{code:string;title:string;detail:string;tab:WorkspaceTab;tone?:"olive"|"paper"|"burgundy"}>=[
  {code:"01",title:"TRIBUTS",detail:"REGISTRE DES TRIBUTS · "+tributeCount+" DOSSIER(S)",tab:"districts",tone:"paper"},
  {code:"02",title:"DISTRICTS",detail:"ADMINISTRATION DES DISTRICTS · 12 SECTEURS",tab:"tributes"},
  {code:"03",title:"MENTOR",detail:"POSTE DU MENTOR · OBSERVATION & DÉCISIONS",tab:"mentor",tone:"burgundy"},
  {code:"04",title:"RÉGIE",detail:"RÉGIE DES ARÈNES · DIRECT & PROGRESSION",tab:"simulation"},
  {code:"05",title:"ATLAS ARÈNES",detail:"ATLAS DES ARÈNES · BIOMES & DANGERS",tab:"arena-guide"},
  {code:"06",title:"RÉSEAU",detail:"RÉSEAU DES MENTORS · SALONS & SYNCHRONISATION",tab:"multiplayer",tone:"burgundy"},
  {code:"07",title:"ARCHIVES",detail:"ARCHIVES NATIONALES · "+archiveCount+" ÉDITION(S)",tab:"foundation",tone:"paper"},
  {code:"08",title:"CRÉATION",detail:"ATELIER DE CRÉATION · "+game.creativeTributes.length+" PERSONNAGE(S)",tab:"creative"},
  {code:"09",title:"SPONSORS",detail:"BUREAU DES SPONSORS · FONDS & LIVRAISONS",tab:"sponsors-guide"},
  {code:"10",title:"BIBLIOTHÈQUE",detail:"BIBLIOTHÈQUE · RÈGLEMENTS & PROTOCOLES",tab:"rules",tone:"paper"},
  {code:"11",title:"PANEM",detail:"ATLAS DE PANEM · DOUZE DISTRICTS",tab:"district-guide"}
 ];
 if(mobile){
  const margin=12,gap=6,innerWidth=safeWidth-margin*2,top=58;
  const heroHeight=Math.min(104,Math.max(82,safeHeight*.18));
  const actionY=top+heroHeight+7,actionHeight=38,moduleY=actionY+actionHeight+9,rowGap=5;
  const columns=3,rows=Math.ceil(nav.length/columns),tileHeight=Math.max(24,Math.min(42,(safeHeight-moduleY-34)/rows-rowGap));
  const tileWidth=(innerWidth-gap*2)/3;
  const moduleStart = nav;
  const footerY=moduleY+rows*(tileHeight+rowGap);
  return <pixiContainer>
   <pixiGraphics draw={g=>drawPanemOsFrame(g,safeWidth,safeHeight)}/>
   <pixiText text="PANEM OS / CENTRAL COMMAND" x={margin+2} y={10} style={{fontFamily:"Courier New",fontSize:14,fontWeight:"bold",fill:0xd9ffe9,letterSpacing:1}}/>
   <pixiText text="STATION PANEM · TERMINAL 01 · LOCAL" x={margin+2} y={29} style={{fontFamily:"Courier New",fontSize:7,fill:0xe9b64d,letterSpacing:.6}}/>
   <PanemOsPanel x={margin} y={top} width={innerWidth} height={heroHeight} title={activeSimulation?"LIVE BROADCAST":"SYSTEM INFORMATION"} detail={editionStatus+"\nTRIBUTES "+tributeCount+" · ARCHIVES "+archiveCount} tone="dark"/>
   <PanemCommandTile x={margin} y={actionY} width={innerWidth} height={actionHeight} code="RUN" title={primaryLabel} detail="" tone="burgundy" onPress={primaryAction}/>
   {moduleStart.map((item,index)=>{
    const column=index%3,row=Math.floor(index/3);
    return <PanemCommandTile key={item.code} x={margin+column*(tileWidth+gap)} y={moduleY+row*(tileHeight+rowGap)} width={tileWidth} height={tileHeight} code={item.code} title={item.title} detail={item.detail} tone={item.tone} onPress={()=>onNavigate(item.tab)}/>;
   })}
   {footerY<safeHeight-8?<pixiText text={"SYSTEM "+gameMode.toUpperCase()+" · LOCAL STORAGE · "+(activeSimulation?"ONLINE":"STANDBY")} x={margin+2} y={footerY+2} style={{fontFamily:"Courier New",fontSize:7,fill:0x8db7a4}}/>:null}
  </pixiContainer>;
 }
 const margin=20,contentWidth=safeWidth-margin*2,mainY=76;
 const mainHeight=Math.min(244,Math.max(190,safeHeight*.42)),mainWidth=contentWidth*.64,sideGap=9;
 const sideX=margin+mainWidth+sideGap,sideWidth=contentWidth-mainWidth-sideGap,moduleY=mainY+mainHeight+26;
 const tileGap=7,columns=4,rows=Math.ceil(nav.length/columns);
 const tileWidth=(contentWidth-tileGap*(columns-1))/columns;
 const tileHeight=Math.max(39,Math.min(55,(safeHeight-moduleY-35)/rows-tileGap));
 const footerY=Math.min(safeHeight-16,moduleY+rows*(tileHeight+tileGap)+1);
 return <pixiContainer>
  <pixiGraphics draw={g=>drawPanemOsFrame(g,safeWidth,safeHeight)}/>
  <pixiText text="PANEM OS / CENTRAL COMMAND" x={margin} y={12} style={{fontFamily:"Courier New",fontSize:18,fontWeight:"bold",fill:0xd9ffe9,letterSpacing:2}}/>
  <pixiText text="STATION PANEM · SECURE OPERATIONS NETWORK" x={margin} y={38} style={{fontFamily:"Courier New",fontSize:9,fill:0xe9b64d,letterSpacing:1}}/>
  <pixiText text="CAPITOL ACCESS // LEVEL 01 // LOCAL NODE" x={safeWidth-278} y={20} style={{fontFamily:"Courier New",fontSize:8,fill:0x59d9f2,letterSpacing:.45}}/>
  <pixiContainer x={margin} y={mainY}>
   <pixiGraphics draw={g=>{
    g.clear();g.rect(0,0,mainWidth,mainHeight).fill({color:0x050a10});
    g.rect(.5,.5,mainWidth-1,mainHeight-1).stroke({color:0x59d9f2,width:1.2});
    g.rect(7,7,mainWidth-14,mainHeight-14).stroke({color:0x59d9f2,alpha:.16,width:.8});
    const horizon=mainHeight*.56,center=mainWidth*.5;
    for(let line=0;line<9;line++){const progress=(line+1)/9,y=horizon+Math.pow(progress,2)*(mainHeight-horizon-8);g.moveTo(8,y).lineTo(mainWidth-8,y).stroke({color:0x55dca1,alpha:.26,width:.8});}
    for(let line=0;line<=12;line++){const edge=8+(mainWidth-16)*line/12;g.moveTo(center,horizon).lineTo(edge,mainHeight-8).stroke({color:0x55dca1,alpha:.28,width:.8});}
    g.circle(center,horizon,Math.min(30,mainWidth*.055)).stroke({color:0xff6d83,alpha:.9,width:1.5});
    g.circle(center,horizon,Math.min(47,mainWidth*.086)).stroke({color:0x59d9f2,alpha:.4,width:.8});
    g.moveTo(center-55,horizon).lineTo(center+55,horizon).stroke({color:0xe9b64d,alpha:.72,width:1});
    g.moveTo(center,horizon-55).lineTo(center,horizon+55).stroke({color:0xe9b64d,alpha:.72,width:1});
    g.rect(12,12,8,8).fill({color:0x62f5a5});g.rect(mainWidth-21,12,8,8).fill({color:0xff6d83});
   }}/>
   <pixiText text="TACTICAL GRID / ARENA TELEMETRY" x={13} y={12} style={{fontFamily:"Courier New",fontSize:9,fontWeight:"bold",fill:0x59d9f2,letterSpacing:.6}}/>
   <pixiText text={activeSimulation?"SIGNAL LOCKED · LIVE":"NO ACTIVE BROADCAST · STANDBY"} x={13} y={mainHeight-19} style={{fontFamily:"Courier New",fontSize:8,fill:activeSimulation?0x62f5a5:0xe9b64d}}/>
  </pixiContainer>
  <pixiContainer x={sideX} y={mainY}>
   <pixiGraphics draw={g=>{
    g.clear();g.rect(0,0,sideWidth,mainHeight).fill({color:0x071019});
    g.rect(.5,.5,sideWidth-1,mainHeight-1).stroke({color:0xe9b64d,width:1.1});
    g.rect(7,7,sideWidth-14,3).fill({color:0xe9b64d,alpha:.85});
    const bars=[{y:82,width:.78,color:0x62f5a5},{y:112,width:.52,color:0x59d9f2},{y:142,width:.35,color:0xff6d83}];
    bars.forEach(bar=>{g.rect(13,bar.y,Math.max(8,sideWidth-26),5).fill({color:0x14252c});g.rect(13,bar.y,Math.max(8,(sideWidth-26)*bar.width),5).fill({color:bar.color});});
    for(let i=0;i<20;i++){const h=3+(i%5)*2;g.rect(14+i*Math.max(2,(sideWidth-34)/20),mainHeight-28-h,2,h).fill({color:i%4===0?0xff6d83:0x59d9f2,alpha:.5});}
   }}/>
   <pixiText text="SYSTEM INFORMATION" x={13} y={13} style={{fontFamily:"Courier New",fontSize:10,fontWeight:"bold",fill:0xffd878}}/>
   <pixiText text={"CORE STATUS     ONLINE\nSIMULATION      "+(activeSimulation?"RUNNING":"IDLE")+"\nTRIBUTES        "+tributeCount+"\nARCHIVES        "+archiveCount+"\nCREATIVE FILES  "+game.creativeTributes.length} x={13} y={42} style={{fontFamily:"Courier New",fontSize:8,lineHeight:16,fill:0xd9ffe9}}/>
   <pixiText text="CPU / MEMORY / NETWORK" x={13} y={mainHeight-18} style={{fontFamily:"Courier New",fontSize:7,fill:0x59d9f2}}/>
  </pixiContainer>
  <pixiText text="NATIVE SYSTEM MODULES // SELECT TO OPEN" x={margin+2} y={moduleY-14} style={{fontFamily:"Courier New",fontSize:9,fontWeight:"bold",fill:0xe9b64d,letterSpacing:.8}}/>
  {nav.map((item,index)=>{const column=index%columns,row=Math.floor(index/columns);return <PanemCommandTile key={item.code} x={margin+column*(tileWidth+tileGap)} y={moduleY+row*(tileHeight+tileGap)} width={tileWidth} height={tileHeight} code={item.code} title={item.title} detail={item.detail} tone={item.tone} onPress={()=>onNavigate(item.tab)}/>;})}
  <PanemCommandTile x={sideX} y={moduleY+2*(tileHeight+tileGap)} width={sideWidth} height={tileHeight} code="RUN" title={primaryLabel} detail={editionStatus} tone="burgundy" onPress={primaryAction}/>
  <pixiText text={"PANEM OS · "+gameMode.toUpperCase()+" · LOCAL NODE · SECURE SESSION"} x={margin+2} y={footerY} style={{fontFamily:"Courier New",fontSize:8,fill:0x8db7a4,letterSpacing:.5}}/>
 </pixiContainer>;
}
