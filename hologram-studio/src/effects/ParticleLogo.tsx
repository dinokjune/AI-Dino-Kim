import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, cancelRender, continueRender, delayRender, interpolate, random, useCurrentFrame } from "remotion";
import { COLORS, FONTS, glow, sec } from "../theme";

export type ParticleLogoProps = {
  logo: string;
  /** 입자가 모이기 시작하는 시점(초) */
  start?: number;
  /** 모이는 데 걸리는 시간(초) */
  gather?: number;
  /** 입자 수 상한 */
  maxParticles?: number;
  color?: string;
  accent?: string;
  fontSize?: number;
};

type Pt = { x: number; y: number };

const CX = 540;
const CY = 1180;

/** 글자를 캔버스에 그려서 픽셀 좌표를 뽑는다 */
const sampleText = (text: string, fontSize: number, max: number): { pts: Pt[]; size: number } => {
  const w = 1000;
  const h = Math.ceil(fontSize * 1.6);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { pts: [], size: fontSize };
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = fontSize;
  ctx.font = `900 ${size}px "${FONTS.sans}"`;
  while (ctx.measureText(text).width > w - 40 && size > 20) {
    size -= 4;
    ctx.font = `900 ${size}px "${FONTS.sans}"`;
  }
  ctx.fillText(text, w / 2, h / 2);
  const data = ctx.getImageData(0, 0, w, h).data;
  const all: Pt[] = [];
  const step = 5;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 128) all.push({ x: x - w / 2 + CX, y: y - h / 2 + CY });
    }
  }
  if (all.length <= max) return { pts: all, size };
  const out: Pt[] = [];
  const every = all.length / max;
  for (let i = 0; i < max; i++) out.push(all[Math.floor(i * every)]);
  return { pts: out, size };
};

/** 입자 로고 피날레: 사방에서 소용돌이치며 모여 로고 글자가 되고, 선명한 글자가 켜짐 */
export const ParticleLogo: React.FC<ParticleLogoProps> = ({
  logo,
  start = 0.2,
  gather = 2.2,
  maxParticles = 900,
  color = COLORS.sky,
  accent = COLORS.pink,
  fontSize = 190,
}) => {
  const frame = useCurrentFrame() - sec(start);
  const [handle] = useState(() => delayRender("폰트 로드 후 로고 좌표 추출"));
  const [sampled, setSampled] = useState<{ pts: Pt[]; size: number } | null>(null);
  const targets = sampled?.pts ?? null;

  useEffect(() => {
    document.fonts
      .load(`900 ${fontSize}px "${FONTS.sans}"`, logo)
      .then(() => {
        setSampled(sampleText(logo, fontSize, maxParticles));
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle, logo, fontSize, maxParticles]);

  const seeds = useMemo(
    () =>
      (targets ?? []).map((_, i) => ({
        angle: random(`a${i}`) * Math.PI * 2,
        radius: 700 + random(`r${i}`) * 700,
        spin: 2 + random(`sp${i}`) * 2.5,
        delay: random(`d${i}`) * 0.35,
        size: 3 + random(`z${i}`) * 4,
        alt: random(`c${i}`) < 0.3,
      })),
    [targets],
  );

  if (!targets) return null;
  const g = sec(gather);
  const reveal = interpolate(frame, [g - 4, g + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = interpolate(frame, [g - 2, g + 3, g + 16], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      {targets.map((p, i) => {
        const s = seeds[i];
        const t = interpolate(frame, [s.delay * g, g], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
        // 소용돌이: 반지름이 줄면서 각도가 돌아간다
        const r = s.radius * (1 - t);
        const a = s.angle + (1 - t) * s.spin * Math.PI;
        const x = p.x + Math.cos(a) * r;
        const y = p.y + Math.sin(a) * r * 0.8;
        const c = s.alt ? accent : color;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s.size,
              height: s.size,
              borderRadius: "50%",
              background: "#fff",
              boxShadow: `0 0 ${s.size * 2}px ${c}`,
              opacity: (0.3 + 0.7 * t) * (1 - reveal * 0.75),
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          top: CY,
          width: "100%",
          transform: "translateY(-50%)",
          textAlign: "center",
          fontFamily: FONTS.sans,
          fontWeight: 900,
          fontSize: sampled?.size ?? fontSize,
          color: "#fff",
          textShadow: glow(color, 0.6 + flash),
          opacity: reveal,
          whiteSpace: "nowrap",
        }}
      >
        {logo}
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.12, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
