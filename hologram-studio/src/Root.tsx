import React from "react";
import { Composition, Folder, Series } from "remotion";
import { HoloStage, StageProps } from "./components/HoloStage";
import { HandwrittenLabel, HandwrittenLabelProps } from "./effects/HandwrittenLabel";
import { HoloCodePanel, HoloCodePanelProps } from "./effects/HoloCodePanel";
import { HoloSiteCarousel, HoloSiteCarouselProps } from "./effects/HoloSiteCarousel";
import { KeywordCaption, KeywordCaptionProps } from "./effects/KeywordCaption";
import { NeonSign, NeonSignProps } from "./effects/NeonSign";
import { ParticleLogo, ParticleLogoProps } from "./effects/ParticleLogo";
import { StatCards, StatCardsProps } from "./effects/StatCards";
import { TagChips, TagChipsProps } from "./effects/TagChips";
import { FPS, HEIGHT, WIDTH, sec } from "./theme";

/** 효과 컴포넌트를 미리보기 배경(HoloStage) 위에 얹는다 */
function onStage<P extends object>(Effect: React.FC<P>) {
  const Staged: React.FC<P & StageProps> = (props) => (
    <HoloStage background={props.background} showGuides={props.showGuides}>
      <Effect {...props} />
    </HoloStage>
  );
  return Staged;
}

const StagedKeywordCaption = onStage(KeywordCaption);
const StagedNeonSign = onStage(NeonSign);
const StagedHandwrittenLabel = onStage(HandwrittenLabel);
const StagedHoloCodePanel = onStage(HoloCodePanel);
const StagedHoloSiteCarousel = onStage(HoloSiteCarousel);
const StagedStatCards = onStage(StatCards);
const StagedTagChips = onStage(TagChips);
const StagedParticleLogo = onStage(ParticleLogo);

const stage: StageProps = { background: "", showGuides: false };

// ── 효과별 기본 입력값 (Studio 오른쪽 Props 패널에서 바로 고칠 수 있음) ──
const captionProps: KeywordCaptionProps & StageProps = {
  ...stage,
  lines: [
    { text: "AI로 영상 편집, 생각보다 쉬워요", start: 0.2, duration: 2.2, highlight: ["AI", "쉬워요"] },
    { text: "명령어 한 줄이면 자막이 붙고", start: 2.4, duration: 2.0, highlight: ["명령어 한 줄"] },
    { text: "홀로그램 효과까지 완성", start: 4.4, duration: 2.0, highlight: ["홀로그램"] },
  ],
};

const neonProps: NeonSignProps & StageProps = { ...stage, top: "DINO KIM", bottom: "AI 활용연구소", start: 0.5 };

const labelProps: HandwrittenLabelProps & StageProps = { ...stage, label: "Builder", start: 0.3, duration: 4.5 };

const codeProps: HoloCodePanelProps & StageProps = {
  ...stage,
  title: "dino.ts",
  code: `const dino = new Agent({\n  role: "builder",\n  tools: ["remotion", "ffmpeg"],\n});\n\nawait dino.render("reel.mp4");`,
  status: "✓ build passing",
};

const siteProps: HoloSiteCarouselProps & StageProps = {
  ...stage,
  perSite: 2.2,
  sites: [
    { name: "AI활용연구소", url: "ailab.dinokim.com" },
    { name: "Dino Blog", url: "dinokim.com/blog", accent: "#FF4FD8" },
    { name: "Hologram Studio", url: "studio.dinokim.com", accent: "#B6FF5C" },
  ],
};

const statProps: StatCardsProps & StageProps = {
  ...stage,
  cards: [
    { label: "조회수", value: "412K" },
    { label: "저장", value: "18.6K" },
    { label: "팔로워 증가", value: "+3,240" },
    { label: "완주율", value: "71%" },
  ],
};

const chipProps: TagChipsProps & StageProps = {
  ...stage,
  tags: ["#브랜딩", "VIRAL", "#AI영상", "#숏폼", "Remotion", "#자동화"],
};

const logoProps: ParticleLogoProps & StageProps = { ...stage, logo: "DINO KIM", start: 0.2, gather: 2.2 };

// 효과별 길이(초)
const D = {
  caption: 7,
  neon: 5,
  label: 5,
  code: 7,
  site: 8,
  stat: 6,
  chip: 6,
  logo: 5,
};

/** 8개 효과를 이어 붙인 쇼케이스 */
const Showcase: React.FC<StageProps> = (stageProps) => (
  <HoloStage {...stageProps}>
    <Series>
      <Series.Sequence durationInFrames={sec(D.neon)}>
        <NeonSign {...neonProps} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={sec(D.label)}>
        <HandwrittenLabel {...labelProps} />
        <KeywordCaption lines={captionProps.lines.slice(0, 2)} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={sec(D.code)}>
        <HoloCodePanel {...codeProps} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={sec(D.site)}>
        <HoloSiteCarousel {...siteProps} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={sec(D.stat)}>
        <StatCards {...statProps} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={sec(D.chip)}>
        <TagChips {...chipProps} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={sec(D.logo)}>
        <ParticleLogo {...logoProps} />
      </Series.Sequence>
    </Series>
  </HoloStage>
);

const common = { fps: FPS, width: WIDTH, height: HEIGHT } as const;

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Effects-1">
      <Composition id="KeywordCaption" component={StagedKeywordCaption} durationInFrames={sec(D.caption)} defaultProps={captionProps} {...common} />
      <Composition id="NeonSign" component={StagedNeonSign} durationInFrames={sec(D.neon)} defaultProps={neonProps} {...common} />
      <Composition id="HandwrittenLabel" component={StagedHandwrittenLabel} durationInFrames={sec(D.label)} defaultProps={labelProps} {...common} />
      <Composition id="HoloCodePanel" component={StagedHoloCodePanel} durationInFrames={sec(D.code)} defaultProps={codeProps} {...common} />
      <Composition id="HoloSiteCarousel" component={StagedHoloSiteCarousel} durationInFrames={sec(D.site)} defaultProps={siteProps} {...common} />
      <Composition id="StatCards" component={StagedStatCards} durationInFrames={sec(D.stat)} defaultProps={statProps} {...common} />
      <Composition id="TagChips" component={StagedTagChips} durationInFrames={sec(D.chip)} defaultProps={chipProps} {...common} />
      <Composition id="ParticleLogo" component={StagedParticleLogo} durationInFrames={sec(D.logo)} defaultProps={logoProps} {...common} />
    </Folder>
    <Composition
      id="Showcase"
      component={Showcase}
      durationInFrames={sec(D.neon + D.label + D.code + D.site + D.stat + D.chip + D.logo)}
      defaultProps={stage}
      {...common}
    />
  </>
);
