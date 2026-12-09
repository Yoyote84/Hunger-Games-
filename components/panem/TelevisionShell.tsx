"use client";
import type { CSSProperties, ReactNode } from "react";
export type TelevisionChannel = "dashboard" | "foundation" | "districts" | "tributes" | "simulation" | "multiplayer" | "settings";
type Props = {
  children: ReactNode; activeChannel: TelevisionChannel; gameMode: "solo" | "multijoueur";
  brandTitle: string; brandSubtitle: string; saveText: string; roleText: string;
  gamepadConnected: boolean; soundEnabled: boolean; onToggleSound: () => void;
  onReplayIntro: () => void; onSoloHome: () => void; onMultiplayer: () => void;
  onNavigate: (channel: TelevisionChannel) => void; tributeCount: number;
  livingCount: number; districtCount: number; canAccessTributes: boolean;
  canAccessSimulation: boolean; canAccessSettings: boolean;
  appearanceStyle: CSSProperties; siteTheme: "capitole" | "district" | "arena";
};
const CHANNELS: ReadonlyArray<{id:TelevisionChannel;number:string;label:string;descriptor:string}> = [
  {id:"dashboard",number:"00",label:"CANAL NATIONAL",descriptor:"Le Capitole"},
  {id:"foundation",number:"01",label:"ARCHIVES",descriptor:"Mémoire de Panem"},
  {id:"districts",number:"02",label:"RÉSEAU TERRITORIAL",descriptor:"Les douze districts"},
  {id:"tributes",number:"03",label:"LA MOISSON",descriptor:"Registre des tributs"},
  {id:"simulation",number:"04",label:"JEUX EN DIRECT",descriptor:"L’arène"},
  {id:"multiplayer",number:"05",label:"LIAISON NATIONALE",descriptor:"Réseau partagé"},
  {id:"settings",number:"06",label:"POSTE DE RÉGIE",descriptor:"Paramètres d’édition"}
];
export default function TelevisionShell(props:Props) {
  const {children,activeChannel,gameMode,brandTitle,brandSubtitle,saveText,roleText,gamepadConnected,
    soundEnabled,onToggleSound,onReplayIntro,onSoloHome,onMultiplayer,onNavigate,tributeCount,livingCount,
    districtCount,canAccessTributes,canAccessSimulation,canAccessSettings,appearanceStyle,siteTheme}=props;
  const current=CHANNELS.find((channel)=>channel.id===activeChannel)??CHANNELS[0];
  const navigate=(channel:TelevisionChannel)=>{
    if(channel==="dashboard") onSoloHome();
    else if(channel==="multiplayer") onMultiplayer();
    else onNavigate(channel);
  };
  const countFor=(channel:TelevisionChannel)=>{
    if(channel==="districts") return String(districtCount).padStart(2,"0");
    if(channel==="tributes") return String(tributeCount).padStart(2,"0");
    if(channel==="simulation") return String(livingCount).padStart(2,"0");
    return "";
  };
  const disabledFor=(channel:TelevisionChannel)=>{
    if(channel==="tributes") return !canAccessTributes;
    if(channel==="simulation") return !canAccessSimulation;
    if(channel==="settings") return !canAccessSettings;
    return false;
  };
  return (
    <main className={"panem-tv-application scene-interface scene-interface--"+activeChannel+(activeChannel==="dashboard"&&gameMode==="solo"?" is-capitol-lobby":"")}
      data-interface={activeChannel} data-theme={siteTheme} data-scene={activeChannel} data-game-mode={gameMode} style={appearanceStyle}>
      <header className="panem-tv-broadcast-header">
        <div className="panem-tv-station-identity">
          <span className="panem-tv-national-seal"><img src="/icons/panem-192.png" alt="Emblème national de Panem" /></span>
          <span className="panem-tv-station-copy"><strong>{brandTitle}</strong><small>{brandSubtitle} · RÉSEAU AUDIOVISUEL NATIONAL</small></span>
        </div>
        <div className="panem-tv-on-air"><i aria-hidden="true" /><span>CAPITOL TELEVISION</span><b>·</b><strong>50e ÉDITION</strong></div>
        <div className="panem-tv-broadcast-meta"><span>{gameMode==="solo"?"ÉDITION INDIVIDUELLE":"RÉSEAU PARTAGÉ"}</span><span>{gamepadConnected?"MANETTE CONNECTÉE":"RÉCEPTEUR ACTIF"}</span></div>
      </header>
      <aside className="panem-tv-control-panel" aria-label="Commandes du téléviseur de Panem">
        <div className="panem-tv-control-heading"><span>RÉCEPTEUR NATIONAL</span><strong>MODÈLE P-50</strong></div>
        <div className="panem-tv-control-brand"><img src="/icons/panem-192.png" alt="" /><div><strong>PANEM</strong><small>APPAREIL HOMOLOGUÉ</small></div></div>
        <div className="panem-tv-tuner-display"><small>FRÉQUENCE SÉLECTIONNÉE</small><div><strong>{current.number}</strong><span>{current.label}</span></div><p>{current.descriptor}</p><span className="panem-tv-tuner-signal"><i /> SIGNAL STABLE</span></div>
        <div className="panem-tv-channel-label"><span>SÉLECTEUR DE CHAÎNES</span><b>7 PRÉRÉGLAGES</b></div>
        <nav className="panem-tv-channel-dial" aria-label="Changer de chaîne">
          {CHANNELS.map((channel)=>{
            const active=channel.id===activeChannel, count=countFor(channel.id);
            return <button key={channel.id} type="button" className={active?"panem-tv-channel active":"panem-tv-channel"}
              onClick={()=>navigate(channel.id)} disabled={disabledFor(channel.id)} aria-current={active?"page":undefined} title={channel.descriptor}>
              <span className="panem-tv-channel-number">{channel.number}</span>
              <span className="panem-tv-channel-copy"><strong>{channel.label}</strong><small>{channel.descriptor}</small></span>
              {count&&<span className="panem-tv-channel-count">{count}</span>}
              <span className="panem-tv-channel-light" aria-hidden="true" />
            </button>;
          })}
        </nav>
        <div className="panem-tv-control-buttons">
          <button type="button" onClick={onToggleSound} aria-pressed={soundEnabled}><span className="panem-tv-control-led" /><span><strong>SON DU POSTE</strong><small>{soundEnabled?"ACTIVÉ":"SILENCIEUX"}</small></span><b>{soundEnabled?"I":"0"}</b></button>
          <button type="button" onClick={onReplayIntro}><span className="panem-tv-control-led" /><span><strong>REDIFFUSION</strong><small>GÉNÉRIQUE NATIONAL</small></span><b>↺</b></button>
        </div>
        <div className="panem-tv-control-footer"><span className="panem-tv-power-led" /><span><strong>{saveText}</strong><small>{roleText}</small></span></div>
      </aside>
      <section className="main-panel panem-tv-receiver" aria-label="Écran du téléviseur">
        <div className="panem-tv-receiver-topline"><span>RÉSEAU NATIONAL DE PANEM</span><strong>CH {current.number} <i>·</i> {current.label}</strong><span>TRANSMISSION 50 / 12</span></div>
        <div className="panem-tv-housing">
          <div className="panem-tv-housing-ridge"><span /><strong>CAPITOL TELEVISION</strong><span /></div>
          <div className="panem-tv-glass-frame"><div className="panem-tv-glass">
            <div className="panem-tv-screen-content"><div className="panem-tv-picture-status"><span><i /> RÉCEPTION NATIONALE</span><span>CH {current.number} · PANEM</span></div>{children}</div>
            <span className="panem-tv-glass-reflection" aria-hidden="true" /><span className="panem-tv-glass-scanlines" aria-hidden="true" />
          </div></div>
          <div className="panem-tv-housing-controls">
            <div className="panem-tv-speaker-grille" aria-hidden="true">{Array.from({length:7},(_,i)=><i key={i}/>)}</div>
            <div className="panem-tv-housing-brand"><strong>PANEM</strong><small>CAPITOL BROADCAST RECEIVER</small></div>
            <div className="panem-tv-knobs" aria-hidden="true"><i/><i/><span>ON / STANDBY</span></div>
          </div>
        </div>
        <div className="panem-tv-receiver-footline"><span>APPAREIL DE RÉCEPTION CIVILE · PANEM</span><span>{saveText}</span></div>
      </section>
      <footer className="panem-tv-system-footer"><span>CAPITOL BROADCAST NETWORK <b>·</b> 001</span><span>ORDRE · PROSPÉRITÉ · UNITÉ</span><span>RÉCEPTEUR {gameMode==="solo"?"PRIVÉ":"CONNECTÉ"}</span></footer>
    </main>
  );
}
