import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Scanlines } from "../components/HoloStage";
import { COLORS, FONTS, boxGlow, glow, sec } from "../theme";

export type HoloCodePanelProps = {
  code: string;
  /** 타이핑 시작 시점(초) */
  start?: number;
  /** 초당 타이핑 글자 수 */
  charsPerSecond?: number;
  title?: string;
  /** 타이핑이 끝나면 뜨는 상태 문구 */
  status?: string;
  /** 패널 위치·크기 (기본: 얼굴을 피한 우상단) */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
};

/** 코드 타이핑 홀로그램 패널: 우상단 반투명 창, 커서 깜빡임, 끝나면 상태창 */
export const HoloCodePanel: React.FC<HoloCodePanelProps> = ({
  code,
  start = 0.3,
  charsPerSecond = 28,
  title = "dino.ts",
  status = "✓ build passing",
  x = 600,
  y = 170,
  width = 440,
  height = 270,
}) => {
  const frame = useCurrentFrame() - sec(start);
  const { fps } = useVideoConfig();
  if (frame < 0) return null;

  const open = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const typedFrames = Math.max(0, frame - 8);
  const chars = Math.min(code.length, Math.floor((typedFrames / fps) * charsPerSecond));
  const done = chars >= code.length;
  const doneAt = 8 + Math.ceil((code.length / charsPerSecond) * fps);
  const statusIn = spring({ frame: frame - doneAt - 4, fps, config: { damping: 12 } });
  const cursorOn = Math.floor(frame / 8) % 2 === 0;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width,
          height,
          transform: `perspective(900px) rotateY(-14deg) scaleY(${open})`,
          transformOrigin: "top center",
          background: COLORS.panel,
          border: `2px solid ${COLORS.sky}`,
          borderRadius: 14,
          boxShadow: boxGlow(COLORS.sky, 0.9),
          backdropFilter: "blur(2px)",
          overflow: "hidden",
          opacity: 0.92,
        }}
      >
        <div
          style={{
            height: 34,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0 12px",
            borderBottom: `1px solid ${COLORS.sky}66`,
            fontFamily: FONTS.mono,
            fontSize: 16,
            color: COLORS.sky,
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 5, background: COLORS.pink }} />
          <span style={{ width: 10, height: 10, borderRadius: 5, background: COLORS.amber }} />
          <span style={{ width: 10, height: 10, borderRadius: 5, background: COLORS.lime }} />
          <span style={{ marginLeft: 8 }}>{title}</span>
        </div>
        <pre
          style={{
            margin: 0,
            padding: "12px 16px",
            fontFamily: FONTS.mono,
            fontSize: 19,
            lineHeight: 1.45,
            color: "#E6FBFF",
            textShadow: glow(COLORS.sky, 0.35),
            whiteSpace: "pre-wrap",
          }}
        >
          {code.slice(0, chars)}
          <span style={{ opacity: cursorOn || !done ? 1 : 0, color: COLORS.sky }}>▌</span>
        </pre>
        <Scanlines opacity={0.22} />
      </div>
      {done ? (
        <div
          style={{
            position: "absolute",
            right: 1080 - (x + width),
            top: y + height + 14,
            padding: "8px 18px",
            borderRadius: 999,
            border: `2px solid ${COLORS.lime}`,
            background: "rgba(20,50,10,0.55)",
            color: COLORS.lime,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 24,
            textShadow: glow(COLORS.lime, 0.4),
            transform: `scale(${statusIn})`,
            opacity: interpolate(statusIn, [0, 1], [0, 1]),
          }}
        >
          {status}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
