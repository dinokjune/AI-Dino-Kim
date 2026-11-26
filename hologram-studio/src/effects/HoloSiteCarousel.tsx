import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Scanlines } from "../components/HoloStage";
import { COLORS, FONTS, boxGlow, glow, sec } from "../theme";

export type Site = {
  name: string;
  url: string;
  /** public/ 기준 스크린샷(png/jpg) 또는 Playwright 녹화(mp4). 비우면 목업 화면 */
  media?: string;
  accent?: string;
};

export type HoloSiteCarouselProps = {
  sites: Site[];
  /** 시작 시점(초) */
  start?: number;
  /** 사이트 하나당 머무는 시간(초) */
  perSite?: number;
};

const W = 760;
const H = 440;
const TOP = 995;

const MockSite: React.FC<{ site: Site; scroll: number }> = ({ site, scroll }) => {
  const accent = site.accent ?? COLORS.sky;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-scroll}px)`, fontFamily: FONTS.sans }}>
      <div style={{ height: 54, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", color: "#fff", fontSize: 20, fontWeight: 700 }}>
        <span style={{ color: accent }}>{site.name}</span>
        <span style={{ opacity: 0.6 }}>소개</span>
        <span style={{ opacity: 0.6 }}>블로그</span>
        <span style={{ opacity: 0.6 }}>문의</span>
      </div>
      <div style={{ margin: "10px 26px", height: 200, borderRadius: 16, background: `linear-gradient(120deg, ${accent}55, #0b1630)`, padding: 26, color: "#fff" }}>
        <div style={{ fontSize: 44, fontWeight: 900 }}>{site.name}</div>
        <div style={{ fontSize: 22, opacity: 0.75, marginTop: 10 }}>{site.url}</div>
      </div>
      <div style={{ display: "flex", gap: 16, margin: "18px 26px" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ flex: 1, height: 170, borderRadius: 12, background: "rgba(255,255,255,0.08)", border: `1px solid ${accent}44` }} />
        ))}
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ margin: "14px 26px", height: 22, width: `${80 - i * 12}%`, borderRadius: 6, background: "rgba(255,255,255,0.12)" }} />
      ))}
    </div>
  );
};

const Media: React.FC<{ site: Site; localFrame: number }> = ({ site, localFrame }) => {
  if (!site.media) return <MockSite site={site} scroll={Math.min(160, localFrame * 2.2)} />;
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" };
  return /\.(png|jpe?g|webp)$/i.test(site.media) ? (
    <Img src={staticFile(site.media)} style={style} />
  ) : (
    <OffthreadVideo src={staticFile(site.media)} style={style} muted />
  );
};

/** 웹사이트 홀로그램 슬라이드: 비스듬한 홀로그램 창이 떠서 사이트를 스와이프, 스캔라인과 하늘색 테두리 */
export const HoloSiteCarousel: React.FC<HoloSiteCarouselProps> = ({ sites, start = 0.3, perSite = 2.5 }) => {
  const frame = useCurrentFrame() - sec(start);
  const { fps } = useVideoConfig();
  if (frame < 0 || sites.length === 0) return null;

  const per = sec(perSite);
  const appear = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const float = Math.sin(frame / 20) * 8;
  const swipe = 12; // 넘어가는 데 걸리는 프레임

  return (
    <AbsoluteFill style={{ perspective: 1400 }}>
      <div
        style={{
          position: "absolute",
          left: (1080 - W) / 2,
          top: TOP + float,
          width: W,
          height: H,
          transform: `rotateY(${-16 + (1 - appear) * -50}deg) rotateX(6deg) rotateZ(-2deg) scale(${0.6 + 0.4 * appear})`,
          opacity: appear * 0.94,
          borderRadius: 18,
          border: `3px solid ${COLORS.sky}`,
          boxShadow: boxGlow(COLORS.sky, 1.2),
          background: "rgba(6,16,32,0.72)",
          overflow: "hidden",
        }}
      >
        {sites.map((site, i) => {
          const local = frame - i * per;
          const inX = i === 0 ? 0 : interpolate(local, [0, swipe], [W, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
          const outX = i === sites.length - 1 ? 0 : interpolate(local, [per, per + swipe], [0, -W], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
          if (local < 0 || local > per + swipe) {
            if (!(i === sites.length - 1 && local >= 0)) return null;
          }
          return (
            <div key={i} style={{ position: "absolute", inset: 0, transform: `translateX(${inX + outX}px)` }}>
              <Media site={site} localFrame={Math.max(0, local)} />
            </div>
          );
        })}
        <Scanlines opacity={0.25} speed={2} />
      </div>
      {/* 창 아래 사이트 이름 */}
      {sites.map((site, i) => {
        const local = frame - i * per;
        const visible = local >= 0 && (local < per || i === sites.length - 1);
        if (!visible) return null;
        const t = spring({ frame: local - 4, fps, config: { damping: 14 } });
        return (
          <div
            key={`label-${i}`}
            style={{
              position: "absolute",
              top: TOP + H + 24,
              width: "100%",
              textAlign: "center",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 34,
              color: COLORS.sky,
              textShadow: glow(COLORS.sky, 0.6),
              opacity: t,
              transform: `translateY(${(1 - t) * 20}px)`,
            }}
          >
            {site.url}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
