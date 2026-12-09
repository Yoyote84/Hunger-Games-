"use client";

import type { CSSProperties, ReactNode } from "react";

export type TelevisionChannel =
  | "dashboard" | "foundation" | "districts" | "tributes"
  | "simulation" | "multiplayer" | "settings";

type ChannelDefinition = {
  id: TelevisionChannel;
  number: string;
  label: string;
  short: string;
  image: string;
  description: string;
};

type Props = {
  children: ReactNode;
  activeChannel: TelevisionChannel;
  gameMode: "solo" | "multijoueur";
  brandTitle: string;
  brandSubtitle: string;
  saveText: string;
  roleText: string;
  gamepadConnected: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReplayIntro: () => void;
  onSoloHome: () => void;
  onMultiplayer: () => void;
  onNavigate: (channel: TelevisionChannel) => void;
  tributeCount: number;
  livingCount: number;
  districtCount: number;
  canAccessTributes: boolean;
  canAccessSimulation: boolean;
  canAccessSettings: boolean;
  appearanceStyle: CSSProperties;
  siteTheme: "capitole" | "district" | "arena";
};

const CHANNELS: ChannelDefinition[] = [
  { id: "dashboard", number: "01", label: "ÉMISSION NATIONALE", short: "ANTENNE", image: "/media/panem/capitol-tv/intro-screen.jpg", description: "Le programme du Capitole" },
  { id: "foundation", number: "02", label: "ARCHIVES", short: "MÉMOIRE", image: "/media/panem/district-12.webp", description: "Les archives nationales" },
  { id: "districts", number: "03", label: "RÉSEAU DES DISTRICTS", short: "PANEM", image: "/media/panem/emblems/district-01-poster.jpg", description: "Les douze territoires" },
  { id: "tributes", number: "04", label: "LA MOISSON", short: "DOSSIERS", image: "/media/panem/emblems/district-12-poster.jpg", description: "Le registre des tributs" },
  { id: "simulation", number: "05", label: "L’ARÈNE", short: "DIRECT", image: "/media/panem/district-07.webp", description: "La retransmission des Jeux" },
  { id: "multiplayer", number: "06", label: "LIAISON NATIONALE", short: "RÉSEAU", image: "/media/panem/emblems/district-03-poster.jpg", description: "Les transmissions partagées" },
  { id: "settings", number: "07", label: "POSTE DE RÉGIE", short: "RÉGLAGES", image: "/media/panem/emblems/district-05-poster.jpg", description: "Les commandes de l’édition" }
];

function SignalArtwork({ scene }: { scene: TelevisionChannel }) {
  return (
    <svg className={"panem-signal-engraving panem-signal-engraving--" + scene} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="panem-registration-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke="#aabbb3" strokeWidth="1" opacity=".19" />
        </pattern>
        <linearGradient id="panem-engraved-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d0b482" />
          <stop offset=".52" stopColor="#927348" />
          <stop offset="1" stopColor="#51412c" />
        </linearGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#panem-registration-grid)" opacity=".34" />
      {scene === "dashboard" && (
        <g fill="none" stroke="url(#panem-engraved-metal)" strokeWidth="3" opacity=".19">
          <circle cx="920" cy="270" r="220" />
          <circle cx="920" cy="270" r="176" />
          <circle cx="920" cy="270" r="116" />
          {Array.from({ length: 24 }, (_, i) => <path key={i} d="M920 30V78" transform={"rotate(" + (i * 15) + " 920 270)"} />)}
          <path d="M695 270H1145M920 45V495M760 110L1080 430M1080 110L760 430" />
        </g>
      )}
      {scene === "foundation" && (
        <g fill="none" stroke="url(#panem-engraved-metal)" strokeWidth="11" opacity=".18">
          <circle cx="970" cy="300" r="172" />
          <circle cx="970" cy="300" r="125" />
          <circle cx="970" cy="300" r="42" />
          {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={970 + Math.cos(i * Math.PI / 4) * 83} cy={300 + Math.sin(i * Math.PI / 4) * 83} r="17" />)}
          <path d="M1090 435H1170V520H1090Z" />
        </g>
      )}
      {scene === "districts" && (
        <g fill="none" stroke="url(#panem-engraved-metal)" opacity=".18">
          <circle cx="963" cy="315" r="235" strokeWidth="3" />
          <circle cx="963" cy="315" r="192" strokeWidth="2" />
          <circle cx="963" cy="315" r="132" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M963 80V127" strokeWidth="7" transform={"rotate(" + (i * 30) + " 963 315)"} />)}
          {Array.from({ length: 12 }, (_, i) => <path key={"line-" + i} d="M963 127V315" strokeWidth="1.5" transform={"rotate(" + (i * 30) + " 963 315)"} />)}
        </g>
      )}
      {scene === "tributes" && (
        <g fill="none" stroke="url(#panem-engraved-metal)" strokeWidth="4" opacity=".17">
          <path d="M790 75H1160V550H790Z" />
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={"M" + (805 + i * 58) + " 78V546"} strokeWidth="9" strokeDasharray="13 16" />)}
          <path d="M790 150H1160M790 470H1160" strokeWidth="2" />
          <circle cx="975" cy="310" r="114" strokeWidth="3" />
        </g>
      )}
      {scene === "simulation" && (
        <g fill="none" stroke="#76adb0" strokeWidth="2" opacity=".19">
          <circle cx="945" cy="320" r="228" />
          <circle cx="945" cy="320" r="178" />
          <circle cx="945" cy="320" r="124" />
          <circle cx="945" cy="320" r="63" />
          <path d="M705 320H1185M945 74V566M780 145L1110 490M1110 145L780 490" />
          <path d="M850 320L915 245L1005 285L1070 225L1145 312" strokeWidth="8" />
        </g>
      )}
      {scene === "multiplayer" && (
        <g fill="none" stroke="url(#panem-engraved-metal)" strokeWidth="4" opacity=".2">
          <path d="M760 172C860 172 860 330 960 330S1060 172 1170 172" />
          <path d="M760 310C860 310 860 470 960 470S1060 310 1170 310" />
          <path d="M760 448C860 448 860 190 960 190S1060 448 1170 448" />
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={780 + (i % 3) * 190} cy={172 + Math.floor(i / 3) * 138} r="14" fill="#b68e59" />)}
          <circle cx="960" cy="310" r="72" strokeWidth="6" />
        </g>
      )}
      {scene === "settings" && (
        <g fill="none" stroke="url(#panem-engraved-metal)" opacity=".19">
          <circle cx="860" cy="310" r="212" strokeWidth="12" />
          <circle cx="860" cy="310" r="174" strokeWidth="4" />
          <circle cx="860" cy="310" r="58" strokeWidth="8" />
          {Array.from({ length: 40 }, (_, i) => <path key={i} d="M860 56V88" strokeWidth={i % 5 === 0 ? 8 : 3} transform={"rotate(" + (i * 9) + " 860 310)"} />)}
          <circle cx="1134" cy="310" r="108" strokeWidth="10" />
          <circle cx="1134" cy="310" r="75" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}

function ChannelMonitor({
  channel,
  active,
  count,
  disabled,
  onChoose
}: {
  channel: ChannelDefinition;
  active: boolean;
  count: string;
  disabled: boolean;
  onChoose: () => void;
}) {
  return (
    <button
      type="button"
      className={"panem-channel-monitor" + (active ? " is-active" : "")}
      onClick={onChoose}
      disabled={disabled}
      aria-current={active ? "page" : undefined}
      aria-label={"Canal " + channel.number + " — " + channel.label}
      title={channel.description}
    >
      <span className="panem-channel-monitor-glass">
        <img src={channel.image} alt="" />
        <span className="panem-channel-monitor-number">{channel.number}</span>
        <span className="panem-channel-monitor-glint" />
        <span className="panem-channel-monitor-led" />
      </span>
      <span className="panem-channel-monitor-copy">
        <strong>{channel.short}</strong>
        <small>{channel.label}</small>
        {count && <i>{count}</i>}
      </span>
    </button>
  );
}

export default function TelevisionShell(props: Props) {
  const {
    children, activeChannel, gameMode, brandTitle, brandSubtitle, saveText, roleText,
    gamepadConnected, soundEnabled, onToggleSound, onReplayIntro, onSoloHome,
    onMultiplayer, onNavigate, tributeCount, livingCount, districtCount,
    canAccessTributes, canAccessSimulation, canAccessSettings, appearanceStyle, siteTheme
  } = props;

  const current = CHANNELS.find((channel) => channel.id === activeChannel) ?? CHANNELS[0];

  const navigate = (channel: TelevisionChannel) => {
    if (channel === "dashboard") onSoloHome();
    else if (channel === "multiplayer") onMultiplayer();
    else onNavigate(channel);
  };

  const countFor = (channel: TelevisionChannel) => {
    if (channel === "districts") return String(districtCount).padStart(2, "0");
    if (channel === "tributes") return String(tributeCount).padStart(2, "0");
    if (channel === "simulation") return String(livingCount).padStart(2, "0");
    return "";
  };

  const disabledFor = (channel: TelevisionChannel) => {
    if (channel === "tributes") return !canAccessTributes;
    if (channel === "simulation") return !canAccessSimulation;
    if (channel === "settings") return !canAccessSettings;
    return false;
  };

  const drawChannels = (channels: ChannelDefinition[]) => channels.map((channel) => (
    <ChannelMonitor
      key={channel.id}
      channel={channel}
      active={channel.id === activeChannel}
      count={countFor(channel.id)}
      disabled={disabledFor(channel.id)}
      onChoose={() => navigate(channel.id)}
    />
  ));

  return (
    <main
      className={"panem-capitol-station scene-interface scene-interface--" + activeChannel}
      data-interface={activeChannel}
      data-theme={siteTheme}
      data-scene={activeChannel}
      data-game-mode={gameMode}
      style={appearanceStyle}
    >
      <svg className="panem-room-vector" viewBox="0 0 1600 1000" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="panem-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#283a42" />
            <stop offset=".42" stopColor="#192a34" />
            <stop offset="1" stopColor="#101a22" />
          </linearGradient>
          <linearGradient id="panem-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b2a081" />
            <stop offset=".16" stopColor="#4d4d43" />
            <stop offset=".44" stopColor="#252b2b" />
            <stop offset=".78" stopColor="#5c5547" />
            <stop offset="1" stopColor="#171d20" />
          </linearGradient>
          <linearGradient id="panem-brass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#58462e" />
            <stop offset=".35" stopColor="#d0b27a" />
            <stop offset=".68" stopColor="#8a6e43" />
            <stop offset="1" stopColor="#3b3226" />
          </linearGradient>
          <linearGradient id="panem-console" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d0c1a4" />
            <stop offset=".15" stopColor="#817a6a" />
            <stop offset=".38" stopColor="#3a3b37" />
            <stop offset="1" stopColor="#171b1b" />
          </linearGradient>
          <pattern id="panem-ribs" width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="#1b2b34" />
            <path d="M3 0V24M8 0V24" stroke="#8b8d7f" strokeWidth="1" opacity=".18" />
            <path d="M12 0V24" stroke="#030a0d" strokeWidth="5" opacity=".45" />
          </pattern>
        </defs>
        <rect width="1600" height="1000" fill="url(#panem-wall)" />
        <rect width="1600" height="850" fill="url(#panem-ribs)" opacity=".74" />
        <path d="M0 78H1600M0 92H1600M0 832H1600" fill="none" stroke="url(#panem-brass)" strokeWidth="3" />
        <path d="M18 105H1582V823H18Z" fill="none" stroke="#a38d66" strokeWidth="2" opacity=".42" />
        <path d="M148 122Q148 102 170 102H1430Q1452 102 1452 122V826Q1452 848 1430 848H170Q148 848 148 826Z" fill="url(#panem-metal)" stroke="#0a1115" strokeWidth="10" />
        <path d="M166 135Q166 121 182 121H1418Q1434 121 1434 135V812Q1434 828 1418 828H182Q166 828 166 812Z" fill="none" stroke="url(#panem-brass)" strokeWidth="7" />
        <path d="M181 149Q181 137 195 137H1405Q1419 137 1419 149V798Q1419 812 1405 812H195Q181 812 181 798Z" fill="#111a1f" stroke="#101214" strokeWidth="9" />
        <path d="M0 857Q800 828 1600 857V1000H0Z" fill="url(#panem-console)" stroke="#101416" strokeWidth="7" />
        <path d="M0 870Q800 845 1600 870" fill="none" stroke="#d7c3a0" strokeWidth="3" opacity=".45" />
        <path d="M30 900H1570M30 977H1570" fill="none" stroke="#b09a70" strokeWidth="2" opacity=".52" />
        <path d="M50 889H1550V988H50Z" fill="none" stroke="#151b1c" strokeWidth="5" />
        {Array.from({ length: 32 }, (_, i) => <path key={i} d={"M" + (72 + i * 46) + " 899V920"} stroke="#171c1d" strokeWidth="4" opacity=".8" />)}
        <g fill="url(#panem-brass)" stroke="#201d17" strokeWidth="4">
          <circle cx="1325" cy="937" r="31" />
          <circle cx="1412" cy="937" r="31" />
          <circle cx="1496" cy="937" r="22" />
        </g>
        <g fill="#c74a3d" stroke="#301c19" strokeWidth="4">
          <circle cx="1090" cy="937" r="10" />
          <circle cx="1132" cy="937" r="10" />
          <circle cx="1174" cy="937" r="10" />
        </g>
        <g fill="#d2c2a3" opacity=".55">
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={90 + i * 34} y="944" width="18" height="12" rx="2" />)}
        </g>
      </svg>

      <header className="panem-broadcast-header">
        <div className="panem-broadcast-identity">
          <img src="/icons/panem-192.png" alt="Emblème de Panem" />
          <div><strong>{brandTitle}</strong><small>{brandSubtitle} · RÉSEAU AUDIOVISUEL NATIONAL</small></div>
        </div>
        <div className="panem-broadcast-station">
          <span className="panem-broadcast-rec"><i /> RÉCEPTION NATIONALE</span>
          <strong>CAPITOL TÉLÉVISION</strong>
          <small>50e ÉDITION · PANEM</small>
        </div>
        <div className="panem-broadcast-status">
          <span>{gameMode === "solo" ? "POSTE CIVIL" : "LIAISON PARTAGÉE"}</span>
          <b>{gamepadConnected ? "MANETTE ACTIVE" : "SIGNAL ACTIF"}</b>
        </div>
      </header>

      <nav className="panem-channel-bank panem-channel-bank--left" aria-label="Préréglages du récepteur">
        {drawChannels(CHANNELS.slice(0, 3))}
      </nav>

      <section className="panem-main-monitor" aria-label="Écran principal Capitol Television">
        <div className="panem-monitor-engraving">
          <span>RÉCEPTEUR CIVIL · MODÈLE 50</span>
          <strong>CH {current.number} / {current.label}</strong>
          <span>SON · IMAGE · SIGNAL NATIONAL</span>
        </div>
        <div className="panem-monitor-bezel">
          <div className="panem-monitor-glass">
            <div className="panem-glass-broadcast-line">
              <span><i /> EN DIRECT DE PANEM</span>
              <strong>CANAL {current.number}</strong>
              <span>ÉDITION 50</span>
            </div>
            <div className="panem-program-viewport">
              <SignalArtwork scene={activeChannel} />
              <div className="panem-program-content">{children}</div>
            </div>
          </div>
        </div>
        <div className="panem-monitor-brandline">
          <span>CAPITOL BROADCAST RECEIVER</span>
          <strong>PANEM</strong>
          <span>50 / 12 · {saveText}</span>
        </div>
      </section>

      <nav className="panem-channel-bank panem-channel-bank--right" aria-label="Services nationaux">
        {drawChannels(CHANNELS.slice(3))}
      </nav>

      <footer className="panem-citizen-console">
        <div className="panem-console-register">
          <span>RÉGLAGE ACTUEL</span>
          <strong>{current.number} · {current.short}</strong>
          <small>{roleText} · {saveText}</small>
        </div>
        <div className="panem-console-tuning">
          <span className="panem-console-tick" /><span className="panem-console-tick" />
          <span className="panem-console-tick" /><span className="panem-console-tick" />
          <span className="panem-console-tick" /><span className="panem-console-tick" />
          <span className="panem-console-tick" />
          <span className="panem-console-scale">00 · 01 · 02 · 03 · 04 · 05 · 06</span>
        </div>
        <div className="panem-console-actions">
          <button type="button" className="panem-console-control" onClick={onToggleSound} aria-pressed={soundEnabled}>
            <span className="panem-console-button-light" /><strong>SON</strong><small>{soundEnabled ? "MARCHE" : "COUPÉ"}</small>
          </button>
          <button type="button" className="panem-console-control" onClick={onReplayIntro}>
            <span className="panem-console-button-light" /><strong>GÉNÉRIQUE</strong><small>REDIFFUSER</small>
          </button>
        </div>
        <div className="panem-console-motto">
          <strong>ORDRE · PROSPÉRITÉ · UNITÉ</strong>
          <small>LE CAPITOLE VEILLE SUR VOUS</small>
        </div>
      </footer>
    </main>
  );
}
