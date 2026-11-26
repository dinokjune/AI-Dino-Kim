import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FACE, FONTS, boxGlow, glow, sec } from "../theme";

export type TagChipsProps = {
  tags: string[];
  /** 첫 칩이 튀어나오는 시점(초) */
  start?: number;
  /** 칩 사이 간격(초) */
  stagger?: number;
  /** 상승 입자 개수 */
  particles?: number;
  /** 칩 영역 위쪽 위치(px) */
  y?: number;
};

const PALETTE = [COLORS.sky, COLORS.pink, COLORS.violet, COLORS.lime, COLORS.amber];

const inFace = (x: number, y: number, pad = 40) =>
  x > FACE.x - pad && x < FACE.x + FACE.width + pad && y > FACE.y - pad && y < FACE.y + FACE.height + pad;

const RisingParticles: React.FC<{ count: number }> = ({ count }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const speed = 3 + random(`s${i}`) * 5;
        const life = 1920 + 200;
        const offset = random(`o${i}`) * life;
        const y = 1920 + 40 - ((frame * speed + offset) % life);
        const baseX = random(`x${i}`) * 1080;
        const x = baseX + Math.sin((frame + i * 13) / (14 + random(`w${i}`) * 10)) * 24;
        const size = 3 + random(`r${i}`) * 7;
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin((frame + i * 7) / 6));
        const color = PALETTE[i % PALETTE.length];
        // 얼굴 위에서는 입자를 숨김
        const opacity = inFace(x, y) ? 0 : twinkle;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "#fff",
              boxShadow: `0 0 ${size * 2}px ${color}, 0 0 ${size * 4}px ${color}`,
              opacity,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** 칩 팝인 + 상승 입자: 알약 모양 색 칩이 톡톡 튀어나오고, 반짝이 입자가 아래에서 위로 (얼굴 위는 피함) */
export const TagChips: React.FC<TagChipsProps> = ({ tags, start = 0.3, stagger = 0.22, particles = 60, y = 1040 }) => {
  const frame = useCurrentFrame() - sec(start);
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <RisingParticles count={particles} />
      <div
        style={{
          position: "absolute",
          top: y,
          left: 70,
          right: 70,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 22,
        }}
      >
        {tags.map((tag, i) => {
          const local = frame - Math.round(i * stagger * fps);
          const pop = spring({ frame: local, fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
          const color = PALETTE[i % PALETTE.length];
          const tilt = (random(`t${i}`) - 0.5) * 10;
          return (
            <div
              key={i}
              style={{
                padding: "14px 30px",
                borderRadius: 999,
                border: `3px solid ${color}`,
                background: `${color}26`,
                color: "#fff",
                fontFamily: FONTS.sans,
                fontWeight: 900,
                fontSize: 46,
                textShadow: glow(color, 0.5),
                boxShadow: boxGlow(color, 0.8),
                transform: `scale(${pop}) rotate(${tilt * (1 - pop) + tilt * 0.3}deg)`,
                opacity: local < 0 ? 0 : Math.min(1, pop * 1.5),
                whiteSpace: "nowrap",
              }}
            >
              {tag}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
