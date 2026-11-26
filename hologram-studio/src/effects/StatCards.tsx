import React from "react";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS, boxGlow, glow, sec } from "../theme";

export type StatCard = { label: string; value: string; color?: string };

export type StatCardsProps = {
  cards: StatCard[];
  /** 첫 카드가 날아오는 시점(초) */
  start?: number;
  /** 카드 사이 간격(초) */
  stagger?: number;
  /** 옆에 흐르는 라인 차트 값(0~1 사이 상대값이면 충분) */
  chart?: number[];
};

const FLIGHT = 18; // 날아오는 데 걸리는 프레임
const CARD_W = 250;
const CARD_H = 150;
const LEFT = 60;
const TOP = 470;
const GAP = 24;

/** "412K" → 숫자 부분만 0부터 세어 올라감 */
const countUp = (value: string, t: number) => {
  const m = value.match(/^([^\d]*)([\d][\d,]*\.?\d*)(.*)$/);
  if (!m) return value;
  const [, pre, num, post] = m;
  const n = parseFloat(num.replace(/,/g, ""));
  const decimals = num.includes(".") ? num.split(".")[1].length : 0;
  const cur = n * t;
  const str = decimals ? cur.toFixed(decimals) : Math.round(cur).toLocaleString("en-US");
  return `${pre}${num.includes(",") || decimals ? str : str.replace(/,/g, "")}${post}`;
};

/** 지표 카드 날아오기: 화면 밖에서 포물선으로 하나씩 자리 잡고, 옆에 라인 차트가 그려짐 */
export const StatCards: React.FC<StatCardsProps> = ({
  cards,
  start = 0.3,
  stagger = 0.45,
  chart = [0.15, 0.22, 0.2, 0.38, 0.34, 0.55, 0.62, 0.58, 0.8, 0.95],
}) => {
  const frame = useCurrentFrame() - sec(start);
  if (frame < 0) return null;

  // 라인 차트 (오른쪽, 얼굴 옆)
  const cw = 230;
  const ch = 380;
  const pts = chart.map((v, i) => [(i / Math.max(1, chart.length - 1)) * cw, ch - v * ch] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const chartT = interpolate(frame, [6, 6 + sec(1.6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const evo = evolvePath(chartT, d);
  const head = getPointAtLength(d, getLength(d) * chartT);

  return (
    <AbsoluteFill>
      {cards.map((card, i) => {
        const local = frame - Math.round(i * stagger * 30);
        if (local < 0) return null;
        const t = interpolate(local, [0, FLIGHT], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
        const fromLeft = i % 2 === 0;
        const endX = LEFT;
        const endY = TOP + i * (CARD_H + GAP);
        const startX = fromLeft ? -CARD_W - 80 : 1080 + 80;
        const startY = endY + 420;
        const arc = 360 * 4 * t * (1 - t);
        const x = interpolate(t, [0, 1], [startX, endX]);
        const y = interpolate(t, [0, 1], [startY, endY]) - arc;
        const rot = (1 - t) * (fromLeft ? -40 : 40);
        const settle = local >= FLIGHT ? Math.sin((local - FLIGHT) / 2.2) * Math.exp(-(local - FLIGHT) / 6) * 0.06 : 0;
        const color = card.color ?? (i % 2 ? COLORS.pink : COLORS.sky);
        const count = interpolate(local, [FLIGHT - 4, FLIGHT + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: CARD_W,
              height: CARD_H,
              transform: `rotate(${rot}deg) scale(${1 + settle})`,
              borderRadius: 18,
              border: `2px solid ${color}`,
              background: "rgba(8,20,40,0.6)",
              boxShadow: boxGlow(color, 0.8),
              padding: "16px 20px",
              boxSizing: "border-box",
              fontFamily: FONTS.sans,
              color: "#fff",
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 700, opacity: 0.8 }}>{card.label}</div>
            <div style={{ fontSize: 62, fontWeight: 900, color, textShadow: glow(color, 0.5), lineHeight: 1.15 }}>
              {countUp(card.value, count)}
            </div>
          </div>
        );
      })}
      <svg width={cw + 40} height={ch + 40} style={{ position: "absolute", left: 790, top: TOP, overflow: "visible" }}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={0} x2={cw} y1={ch - g * ch} y2={ch - g * ch} stroke={`${COLORS.sky}33`} strokeWidth={1} />
        ))}
        <path d={d} fill="none" stroke={COLORS.sky} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"
          strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset}
          style={{ filter: `drop-shadow(0 0 6px ${COLORS.sky}) drop-shadow(0 0 16px ${COLORS.sky})` }} />
        {chartT > 0 && head ? <circle cx={head.x} cy={head.y} r={10} fill="#fff" style={{ filter: `drop-shadow(0 0 10px ${COLORS.sky})` }} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
