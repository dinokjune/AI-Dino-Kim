import React from "react";
import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, SAFE, sec } from "../theme";

export type CaptionLine = {
  text: string;
  /** 시작 시점(초) */
  start: number;
  /** 길이(초) */
  duration: number;
  /** 하늘색으로 강조할 단어들 */
  highlight?: string[];
};

export type KeywordCaptionProps = {
  lines: CaptionLine[];
  fontSize?: number;
  highlightColor?: string;
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const Line: React.FC<{ line: CaptionLine; fontSize: number; highlightColor: string }> = ({
  line,
  fontSize,
  highlightColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });

  const words = line.highlight?.filter(Boolean) ?? [];
  const parts = words.length
    ? line.text.split(new RegExp(`(${words.map(escapeRe).join("|")})`, "g"))
    : [line.text];

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
      <div
        style={{
          marginBottom: SAFE.bottom,
          maxWidth: 1080 - SAFE.left - SAFE.right,
          textAlign: "center",
          fontFamily: FONTS.sans,
          fontWeight: 900,
          fontSize,
          lineHeight: 1.25,
          color: COLORS.white,
          WebkitTextStroke: `${Math.round(fontSize / 7)}px #000`,
          paintOrder: "stroke fill",
          transform: `scale(${0.85 + 0.15 * pop})`,
          opacity: pop,
          wordBreak: "keep-all",
        }}
      >
        {parts.map((p, i) => (
          <span key={i} style={{ color: words.includes(p) ? highlightColor : undefined }}>
            {p}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** 키워드 강조 자막: 흰 글씨 + 검정 테두리, 강조 단어만 하늘색, 릴스 하단 버튼 위 */
export const KeywordCaption: React.FC<KeywordCaptionProps> = ({
  lines,
  fontSize = 76,
  highlightColor = COLORS.sky,
}) => (
  <AbsoluteFill>
    {lines.map((line, i) => (
      <Sequence key={i} from={sec(line.start)} durationInFrames={Math.max(1, sec(line.duration))} layout="none">
        <Line line={line} fontSize={fontSize} highlightColor={highlightColor} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
