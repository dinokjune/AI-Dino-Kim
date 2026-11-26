import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS, SAFE, glow, sec } from "../theme";

export type HandwrittenLabelProps = {
  label: string;
  /** 나타나는 시점(초) */
  start?: number;
  /** 머무는 시간(초) */
  duration?: number;
  color?: string;
  /** 기울기(도) */
  rotate?: number;
};

/** 손글씨 역할 라벨: 좌상단 기울어진 손글씨, 밑줄이 왼쪽→오른쪽으로 그려짐 */
export const HandwrittenLabel: React.FC<HandwrittenLabelProps> = ({
  label,
  start = 0.3,
  duration = 4,
  color = COLORS.white,
  rotate = -8,
}) => {
  const frame = useCurrentFrame() - sec(start);
  const end = sec(duration);
  const write = interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const underline = interpolate(frame, [10, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const out = interpolate(frame, [end - 10, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < 0) return null;

  const width = Math.max(240, label.length * 70);
  const pathLen = width * 1.1;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: SAFE.left + 20,
          top: SAFE.top + 40,
          transform: `rotate(${rotate}deg)`,
          transformOrigin: "left center",
          opacity: out,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.hand,
            fontSize: 130,
            lineHeight: 1,
            color,
            textShadow: glow(COLORS.sky, 0.6),
            clipPath: `inset(-20% ${100 - write * 100}% -20% -5%)`,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
        <svg width={width + 40} height={40} style={{ display: "block", marginTop: -6 }}>
          <path
            d={`M 6 26 C ${width * 0.3} 14, ${width * 0.6} 34, ${width} 18`}
            stroke={COLORS.sky}
            strokeWidth={9}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={pathLen}
            strokeDashoffset={pathLen * (1 - underline)}
            style={{ filter: `drop-shadow(0 0 8px ${COLORS.sky})` }}
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
