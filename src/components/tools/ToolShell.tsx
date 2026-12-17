"use client";

import dynamic from "next/dynamic";

/**
 * Renders the tool for a slug. Each tool is code-split so visitors only
 * download the JavaScript for the tool they actually open.
 */
const SubtitleTimeMachine = dynamic(() => import("./SubtitleTimeMachine"), { ssr: false });
const MarathonPlanner = dynamic(() => import("./MarathonPlanner"), { ssr: false });
const ColorPaletteExtractor = dynamic(() => import("./ColorPaletteExtractor"), { ssr: false });
const AiHardwareCalculator = dynamic(() => import("./AiHardwareCalculator"), { ssr: false });
const TokenAnalyzer = dynamic(() => import("./TokenAnalyzer"), { ssr: false });
const VideoStorageCalculator = dynamic(() => import("./VideoStorageCalculator"), { ssr: false });
const MetadataCleaner = dynamic(() => import("./MetadataCleaner"), { ssr: false });
const TextDiffDetector = dynamic(() => import("./TextDiffDetector"), { ssr: false });
const QrStudio = dynamic(() => import("./QrStudio"), { ssr: false });
const ScreenCropSimulator = dynamic(() => import("./ScreenCropSimulator"), { ssr: false });

export default function ToolShell({ slug }: { slug: string }) {
  switch (slug) {
    case "subtitle-time-machine":
      return <SubtitleTimeMachine />;
    case "marathon-planner":
      return <MarathonPlanner />;
    case "color-palette-extractor":
      return <ColorPaletteExtractor />;
    case "ai-hardware-calculator":
      return <AiHardwareCalculator />;
    case "token-analyzer":
      return <TokenAnalyzer />;
    case "video-storage-calculator":
      return <VideoStorageCalculator />;
    case "metadata-cleaner":
      return <MetadataCleaner />;
    case "text-diff-detector":
      return <TextDiffDetector />;
    case "qr-studio":
      return <QrStudio />;
    case "screen-crop-simulator":
      return <ScreenCropSimulator />;
    default:
      return null;
  }
}
