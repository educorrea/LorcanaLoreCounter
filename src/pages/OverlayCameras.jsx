import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useGameState } from "../hooks/useGameState";
import { useSyncedTimer } from "../hooks/useSyncedTimer";
import { INK_BY_ID, readColors } from "../constants/lorcana";
import styles from "./OverlayCameras.module.css";

const STAGE_W = 1920;
const STAGE_H = 1080;
const MAX_LORE = 20;
const STEPS = Array.from({ length: MAX_LORE + 1 }, (_, i) => MAX_LORE - i);
const INK_ICON = {
  amber: "/inks/amber.png",
  amethyst: "/inks/amethyst.png",
  emerald: "/inks/emerald.png",
  ruby: "/inks/ruby.png",
  sapphire: "/inks/sapphire.png",
  steel: "/inks/steel.png",
};

const DEMO_STATE = {
  player1: {
    name: "Jogador 1",
    lore: 9,
    record: { wins: 2, losses: 1, draws: 1 },
    colors: ["amethyst", "amber"],
  },
  player2: {
    name: "Jogador 2",
    lore: 14,
    record: { wins: 2, losses: 1, draws: 1 },
    colors: ["sapphire", "amber"],
  },
  series: { type: "BO3", games: ["p2"] },
  round: "3",
  timer: {
    durationSeconds: 50 * 60,
    remainingSeconds: 35 * 60,
    running: false,
    endsAt: null,
  },
};

function useStageScale() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const fit = () => {
      setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return scale;
}

function spacedRecord(record) {
  const wins = record?.wins ?? 0;
  const losses = record?.losses ?? 0;
  const draws = record?.draws ?? 0;
  return `${wins} - ${losses} - ${draws}`;
}

const EMPTY_HEX = "20,2 36,11 36,29 20,38 4,29 4,11";

function InkHex({ id }) {
  const ink = INK_BY_ID[id];
  if (!ink) {
    return (
      <svg className={styles.hex} viewBox="0 0 40 40" role="img" aria-label="Cor desconhecida">
        <polygon points={EMPTY_HEX} fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  return <img className={styles.hex} src={INK_ICON[id]} alt={ink.label} />;
}

function Diamond({ filled }) {
  return (
    <svg width="26" height="26" viewBox="0 0 20 20" className={`${styles.diamond} ${filled ? styles.diamondFilled : ""}`}>
      <polygon points="10,1 19,10 10,19 1,10" />
    </svg>
  );
}

function SeriesDiamonds({ playerKey, series, winsNeeded }) {
  const type = series?.type ?? "BO3";
  const games = series?.games ?? [];
  const total = winsNeeded[type] ?? 2;
  const myWins = games.filter((g) => g === playerKey).length;

  return (
    <div className={styles.seriesDiamonds}>
      {Array.from({ length: total }).map((_, i) => (
        <Diamond key={i} filled={i < myWins} />
      ))}
    </div>
  );
}

function LoreTrack({ lore }) {
  return (
    <div className={styles.trackInner}>
      <div className={styles.trackLabel}>Vitória</div>
      <div className={styles.steps}>
        {STEPS.map((step) => {
          const isActive = step === lore;
          const isFilled = step <= lore;
          const isWin = step === MAX_LORE;
          return (
            <div
              key={step}
              className={[
                styles.step,
                isFilled ? styles.filled : "",
                isActive ? styles.active : "",
                isWin ? styles.win : "",
              ].join(" ")}
            >
              <span className={styles.num}>{step}</span>
            </div>
          );
        })}
      </div>
      <div className={styles.trackLabel}>Início</div>
    </div>
  );
}

function CameraWell({ guide, index }) {
  const ref = useRef(null);
  const [box, setBox] = useState(null);

  useEffect(() => {
    if (!guide) return undefined;
    const measure = () => {
      const node = ref.current;
      const stage = node?.closest("[data-stage]");
      if (!node || !stage) return;
      const rect = node.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const scale = stageRect.width / STAGE_W || 1;
      setBox({
        x: Math.round((rect.left - stageRect.left) / scale),
        y: Math.round((rect.top - stageRect.top) / scale),
        w: Math.round(rect.width / scale),
        h: Math.round(rect.height / scale),
      });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [guide]);

  return (
    <div ref={ref} className={`${styles.camera} ${guide ? styles.cameraGuide : ""}`}>
      {guide && (
        <div className={styles.guideLabel}>
          <span>Câmera {index}</span>
          {box && (
            <small>
              {box.w}×{box.h} em {box.x},{box.y}
            </small>
          )}
        </div>
      )}
    </div>
  );
}

function PlayerRail({ side, player, playerKey, series, winsNeeded, guide, index }) {
  const won = player.lore >= MAX_LORE;
  const [inkA, inkB] = readColors(player.colors);
  const main = (
    <div className={styles.main}>
      <CameraWell guide={guide} index={index} />
      <div className={`${styles.identity} ${won ? styles.won : ""}`}>
        <div className={styles.name}>{player.name}</div>
        <div className={styles.record}>{spacedRecord(player.record)}</div>
        <div className={styles.ornament} aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
        <div className={styles.inks}>
          <InkHex id={inkA} />
          <InkHex id={inkB} />
        </div>
        <SeriesDiamonds playerKey={playerKey} series={series} winsNeeded={winsNeeded} />
        <img className={styles.brand} src="/brand/inkterior.png" alt="Inkterior" />
      </div>
    </div>
  );
  const track = (
    <div className={`${styles.track} ${won ? styles.won : ""}`}>
      <LoreTrack lore={player.lore} />
    </div>
  );

  return (
    <aside className={`${styles.rail} ${side === "left" ? styles.railLeft : styles.railRight}`}>
      {side === "left" ? main : track}
      {side === "left" ? track : main}
    </aside>
  );
}

const LOGO_MAX_W = 280;
const LOGO_MAX_H = 86;

function fitLogo(img) {
  if (!img?.naturalWidth || !img?.naturalHeight) return;
  const scale = Math.min(1, LOGO_MAX_W / img.naturalWidth, LOGO_MAX_H / img.naturalHeight);
  img.style.width = `${Math.round(img.naturalWidth * scale)}px`;
  img.style.height = `${Math.round(img.naturalHeight * scale)}px`;
}

function RoundClock({ round, timer, logoSrc, light = false }) {
  const { label, expired } = useSyncedTimer(timer);
  return (
    <div className={`${styles.roundBar} ${logoSrc ? styles.roundBarPartner : ""} ${light ? styles.roundBarLight : ""}`}>
      <div className={styles.roundBlock}>
        <span className={styles.roundLabel}>Rodada</span>
        <span className={styles.roundValue}>{round}</span>
      </div>
      {logoSrc ? (
        <div className={styles.partnerMark}>
          <img src={logoSrc} alt="" onLoad={(event) => fitLogo(event.currentTarget)} />
        </div>
      ) : (
        <div className={styles.roundDivider} />
      )}
      <div className={styles.roundBlock}>
        <span className={styles.roundLabel}>Tempo</span>
        <span className={`${styles.timeValue} ${expired ? styles.timeExpired : ""}`}>{label}</span>
      </div>
    </div>
  );
}

export default function OverlayCameras({ logoSrc = null, light = false }) {
  const [searchParams] = useSearchParams();
  const guide = searchParams.has("guia");
  const demo = searchParams.has("demo");
  const chroma = searchParams.has("chroma");
  const scale = useStageScale();
  const { gameState, loading, WINS_NEEDED } = useGameState("partida1");

  useEffect(() => {
    const bg = chroma ? "#00ff00" : "transparent";
    document.body.style.background = bg;
    document.documentElement.style.background = bg;
    return () => {
      document.body.style.background = "";
      document.documentElement.style.background = "";
    };
  }, [chroma]);

  if (loading && !demo) return null;

  const state = demo ? DEMO_STATE : gameState;

  return (
    <div className={styles.viewport}>
      <div className={styles.scaleBox} style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
        <div className={styles.stage} data-stage style={{ transform: `scale(${scale})` }}>
          <RoundClock round={state.round} timer={state.timer} logoSrc={logoSrc} light={light} />
          <PlayerRail
            side="left"
            index={1}
            player={state.player1}
            playerKey="p1"
            series={state.series}
            winsNeeded={WINS_NEEDED}
            guide={guide}
          />
          <PlayerRail
            side="right"
            index={2}
            player={state.player2}
            playerKey="p2"
            series={state.series}
            winsNeeded={WINS_NEEDED}
            guide={guide}
          />
        </div>
      </div>
    </div>
  );
}
