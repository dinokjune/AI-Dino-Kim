import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { COLORS, FONTS, glow, sec } from "../theme";

export type NeonSignProps = {
  /** 윗줄(핑크) */
  top: string;
  /** 아랫줄(하늘색) */
  bottom: string;
  /** 켜지기 시작하는 시점(초) */
  start?: number;
  topColor?: string;
  bottomColor?: string;
  /** 화면 위에서부터의 위치(px) */
  y?: number;
};

// 형광등이 켜질 때처럼 켜짐/꺼짐이 반복되다 안정되는 패턴 (프레임 단위)
const FLICKER = [1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1];

const useNeon = (startFrame: number, seed: string) => {
  const frame = useCurrentFrame() - startFrame;
  if (frame < 0) return 0;
  if (frame < FLICKER.length) return FLICKER[frame] * (0.6 + 0.4 * random(`${seed}-${frame}`));
  // 켜진 뒤의 미세한 떨림 + 아주 가끔 한 프레임 깜빡
  const jitter = 0.92 + 0.08 * random(`${seed}-j-${frame}`);
  const blink = random(`${seed}-b-${frame}`) < 0.012 ? 0.45 : 1;
  return jitter * blink;
};

const NeonLine: React.FC<{ text: string; color: string; on: number; size: number }> = ({ text, color, on, size }) => (
  <div
    style={{
      fontFamily: FONTS.sans,
      fontWeight: 900,
      fontSize: size,
      letterSpacing: 4,
      color: on > 0.05 ? "#fff" : "rgba(255,255,255,0.08)",
      textShadow: on > 0.05 ? glow(color, 1.1 * on) : "none",
      WebkitTextStroke: `2px ${color}`,
      opacity: 0.25 + 0.75 * on,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

/** 네온 사인 켜지기: 깜빡이다 켜지고 미세하게 떨림, 윗줄 핑크·아랫줄 하늘색, 빛 번짐 3겹 */
export const NeonSign: React.FC<NeonSignProps> = ({
  top,
  bottom,
  start = 0.5,
  topColor = COLORS.pink,
  bottomColor = COLORS.sky,
  y = 1180,
}) => {
  const s = sec(start);
  const onTop = useNeon(s, "top");
  const onBottom = useNeon(s + 8, "bottom");
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: y, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <NeonLine text={top} color={topColor} on={onTop} size={120} />
        <NeonLine text={bottom} color={bottomColor} on={onBottom} size={88} />
      </div>
    </AbsoluteFill>
  );
};
