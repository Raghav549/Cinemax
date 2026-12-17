export type ToolMeta = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  faqs: Array<{ question: string; answer: string }>;
};

export const TOOLS: readonly ToolMeta[] = [
  {
    slug: "subtitle-time-machine",
    name: "Subtitle Time Machine",
    tagline: "Fix SRT/VTT subtitle timing",
    description:
      "Upload SRT or WebVTT subtitle files, shift timestamps, repair overlapping cues, convert between formats and download corrected files — entirely in your browser.",
    category: "Video",
    faqs: [
      {
        question: "Are my subtitle files uploaded to a server?",
        answer: "No. Files are read locally with the File API and processed in your browser. Nothing leaves your device.",
      },
      {
        question: "Which formats are supported?",
        answer: "SRT (.srt) and WebVTT (.vtt) for both input and output, with optional overlap repair and minimum-duration enforcement.",
      },
      {
        question: "How do I fix subtitles that are out of sync?",
        answer: "Enter the offset in milliseconds (positive to delay, negative to advance), apply it, preview the result, then download the corrected file.",
      },
    ],
  },
  {
    slug: "marathon-planner",
    name: "Movie Marathon Planner",
    tagline: "Plan movie schedules with breaks",
    description:
      "Build a personalised movie schedule from selected titles, runtimes, break lengths, a start time and your available viewing hours.",
    category: "Planning",
    faqs: [
      {
        question: "How does the planner decide what fits?",
        answer: "It adds runtimes and breaks in order, then stops when the next title would end after your available window. You can also see the total runtime and finish time.",
      },
      {
        question: "Can I plan across multiple days?",
        answer: "Yes — set your available hours per day and the planner shows which day each title lands on.",
      },
    ],
  },
  {
    slug: "color-palette-extractor",
    name: "Color Palette Extractor",
    tagline: "Extract HEX/RGB/CSS palettes from images",
    description:
      "Upload an image (or capture a video frame) and extract its dominant colours as HEX, RGB and ready-to-use CSS palettes.",
    category: "Design",
    faqs: [
      {
        question: "Are images uploaded to a server?",
        answer: "No. Images are processed locally with Canvas. Your files never leave your device.",
      },
      {
        question: "How are dominant colours found?",
        answer: "The image is downscaled and quantized; colours are clustered and ranked by pixel share, so the palette reflects what the image actually contains.",
      },
    ],
  },
  {
    slug: "ai-hardware-calculator",
    name: "AI Model Hardware Calculator",
    tagline: "Estimate RAM, VRAM and storage for AI models",
    description:
      "Estimate memory and storage requirements for different model sizes, quantization levels and context lengths — with clearly documented assumptions.",
    category: "AI",
    faqs: [
      {
        question: "What assumptions does the calculator use?",
        answer: "Weight memory = parameter count × bytes per weight for the chosen quantization. KV cache is estimated from context length, layer count and hidden size. These are documented estimates, not guarantees.",
      },
      {
        question: "Why is inference memory higher than the model file size?",
        answer: "Runtime memory includes weights plus KV cache, activations and framework overhead. The calculator shows each component separately.",
      },
    ],
  },
  {
    slug: "token-analyzer",
    name: "Prompt Token & Context Budget Analyzer",
    tagline: "Token counts and context budget analysis",
    description:
      "Estimate a prompt budget with a transparent character-based heuristic, compare it with a context budget you enter, and calculate input cost from a price you supply. No provider tokenizer or API is used.",
    category: "AI",
    faqs: [
      {
        question: "Are the token counts exact?",
        answer: "No. This browser-only tool estimates tokens as characters divided by four. Provider tokenizers differ, so use that provider's tokenizer for exact counts."
      },
      {
        question: "How is cost estimated?",
        answer: "Enter your input price per million tokens; the tool multiplies that rate by the rough input-token estimate. It does not look up prices or make API calls."
      },
    ],
  },
  {
    slug: "video-storage-calculator",
    name: "Video Storage & Bitrate Calculator",
    tagline: "Bitrate, file size and compression estimates",
    description:
      "Estimate decimal file size from duration and average video/audio bitrate, or solve for average bitrate from a target size. Container overhead and variable bitrate are not included.",
    category: "Video",
    faqs: [
      {
        question: "How is the estimated size calculated?",
        answer: "It multiplies the entered average video and audio bitrates by duration, then converts bits to decimal gigabytes. Container overhead and variable bitrate are excluded."
      },
      {
        question: "Can I work backwards from a target file size?",
        answer: "Yes — enter a target size and duration and the tool computes the maximum average bitrate you can use.",
      },
    ],
  },
  {
    slug: "metadata-cleaner",
    name: "Metadata Inspector & Cleaner",
    tagline: "Inspect and strip image metadata locally",
    description:
      "Check common EXIF, XMP, IPTC and text metadata markers in JPEG, PNG and WebP files, then locally re-encode an image without carrying most metadata forward. Files are never uploaded.",
    category: "Privacy",
    faqs: [
      {
        question: "Are my images uploaded?",
        answer: "Never. Inspection and cleaning happen entirely in your browser. The cleaned file is generated on your device.",
      },
      {
        question: "Can this guarantee every metadata field is removed?",
        answer: "No. The tool reports common markers and re-encodes the image through the browser canvas, which omits most embedded metadata. It is not a forensic guarantee; verify sensitive files with a dedicated metadata auditor."
      },
    ],
  },
  {
    slug: "text-diff-detector",
    name: "Text Difference & Duplicate Detector",
    tagline: "Word-level diffs and duplicate detection",
    description:
      "Compare two texts locally with a word-like token diff, calculate a normalized matched-token ratio, find exact shared paragraphs and download a text report.",
    category: "Text",
    faqs: [
      {
        question: "How is the matched-token ratio measured?",
        answer: "It divides the number of matching word-like tokens in the longest common subsequence by the larger word-like token count. It is not a plagiarism or authorship judgment."
      },
      {
        question: "Can I download the report?",
        answer: "Yes — a plain-text report with the diff summary, similarity scores and duplicate list is generated locally.",
      },
    ],
  },
  {
    slug: "qr-studio",
    name: "Offline QR Studio",
    tagline: "Generate QR codes for URLs, text, Wi-Fi and more",
    description:
      "Generate customizable QR codes for URLs, plain text, Wi-Fi credentials and contact cards, with PNG and SVG export — fully offline.",
    category: "Utilities",
    faqs: [
      {
        question: "Does QR generation need a server?",
        answer: "No. QR codes are encoded locally with a bundled encoder. Nothing is sent anywhere.",
      },
      {
        question: "Which formats are supported?",
        answer: "URLs, plain text, Wi-Fi credentials (WPA/WEP/open) and vCard contact cards, exported as PNG or SVG.",
      },
    ],
  },
  {
    slug: "screen-crop-simulator",
    name: "Screen Size, Aspect Ratio & Cinema Crop Simulator",
    tagline: "Display dimensions and cinematic crop previews",
    description:
      "Enter source pixel dimensions, preview a center crop or letterbox at common display and cinema ratios, and calculate the resulting frame dimensions. An optional local image preview never leaves your device.",
    category: "Video",
    faqs: [
      {
        question: "What aspect ratios are included?",
        answer: "Common display ratios (16:9, 4:3, 21:9, 32:9) and cinematic ratios (2.39:1, 1.85:1, 1.37:1), plus custom ratios.",
      },
      {
        question: "What does the crop preview show?",
        answer: "A visual preview of how a source frame is letterboxed or cropped to the target ratio, with the resulting pixel dimensions.",
      },
    ],
  },
];

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}
