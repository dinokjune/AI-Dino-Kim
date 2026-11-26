import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { COLORS, FACE, SAFE } from "../theme";

export type StageProps = {
  /** public/ 폴더 기준 배경 영상 경로 (예: "dino.mp4"). 비우면 자리표시 캐릭터 */
  background?: string;
  /** 얼굴 영역·안전 영역 가이드 표시 */
  showGuides?: boolean;
};

const isImage = (p: string) => /\.(png|jpe?g|webp)$/i.test(p);

/** 효과 미리보기용 배경: 어두운 그라데이션 + 자리표시 캐릭터 실루엣 */
export const HoloStage: React.FC<StageProps & { children?: React.ReactNode }> = ({
  background,
  showGuides = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame / 18) * 6;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink }}>
      {background ? (
        isImage(background) ? (
          <Img src={staticFile(background)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <OffthreadVideo src={staticFile(background)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )
      ) : (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 35%, #1b2a4a 0%, #0a1020 55%, #04060c 100%)",
          }}
        >
          {/* 자리표시 캐릭터 실루엣 */}
          <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
            <defs>
              <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2b3d63" />
                <stop offset="1" stopColor="#111a2e" />
              </linearGradient>
            </defs>
            <g transform={`translate(0 ${breathe})`}>
              <ellipse cx="540" cy="710" rx="200" ry="240" fill="url(#body)" />
              <path d="M220 1920 C 230 1300, 380 1080, 540 1080 C 700 1080, 850 1300, 860 1920 Z" fill="url(#body)" />
            </g>
          </svg>
        </AbsoluteFill>
      )}
      {children}
      {showGuides ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: FACE.x,
              top: FACE.y,
              width: FACE.width,
              height: FACE.height,
              border: "3px dashed rgba(255,80,80,0.8)",
              color: "rgba(255,120,120,0.9)",
              fontSize: 28,
              padding: 8,
            }}
          >
            FACE
          </div>
          <div
            style={{
              position: "absolute",
              left: SAFE.left,
              top: SAFE.top,
              right: SAFE.right,
              bottom: SAFE.bottom,
              border: "3px dashed rgba(255,255,0,0.6)",
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/** 홀로그램 패널 위에 깔리는 스캔라인 */
export const Scanlines: React.FC<{ opacity?: number; speed?: number }> = ({ opacity = 0.18, speed = 1.5 }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
        backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.9) 0px, rgba(255,255,255,0.9) 1px, transparent 2px, transparent 5px)",
        backgroundPositionY: `${frame * speed}px`,
        mixBlendMode: "overlay",
      }}
    />
  );
};
