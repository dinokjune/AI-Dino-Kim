import { loadFont as loadNotoSansKR } from "@remotion/google-fonts/NotoSansKR";
import { loadFont as loadNanumPen } from "@remotion/google-fonts/NanumPenScript";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// 세로 숏폼 기본 규격
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

export const COLORS = {
  sky: "#5CE1FF",
  pink: "#FF4FD8",
  violet: "#9B7BFF",
  lime: "#B6FF5C",
  amber: "#FFC94D",
  white: "#FFFFFF",
  ink: "#05070F",
  panel: "rgba(10, 30, 50, 0.38)",
};

export const FONTS = {
  sans: loadNotoSansKR("normal", { weights: ["700", "900"], ignoreTooManyRequestsWarning: true }).fontFamily,
  hand: loadNanumPen("normal", { ignoreTooManyRequestsWarning: true }).fontFamily,
  mono: loadMono("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily,
};

/** 빛 번짐 3겹 (가까운 번짐, 중간, 먼 번짐) */
export const glow = (color: string, strength = 1) =>
  [
    `0 0 ${6 * strength}px ${color}`,
    `0 0 ${18 * strength}px ${color}`,
    `0 0 ${42 * strength}px ${color}`,
  ].join(", ");

export const boxGlow = (color: string, strength = 1) =>
  [
    `0 0 ${8 * strength}px ${color}`,
    `0 0 ${24 * strength}px ${color}88`,
    `inset 0 0 ${16 * strength}px ${color}55`,
  ].join(", ");

/**
 * 릴스·쇼츠 UI에 가리지 않는 안전 영역(px).
 * 아래는 캡션·버튼, 오른쪽은 좋아요·댓글 버튼 자리.
 */
export const SAFE = { top: 220, bottom: 400, left: 60, right: 160 };

/** 캐릭터 얼굴이 오는 기본 위치. 그래픽은 이 사각형을 피한다. */
export const FACE = { x: 320, y: 450, width: 440, height: 520 };

export const sec = (s: number) => Math.round(s * FPS);
