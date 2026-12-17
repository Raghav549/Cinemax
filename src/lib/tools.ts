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
      "Count tokens with a locally bundled tokenizer, see context-window utilisation, remaining capacity and configurable cost estimates for your prompts.",
    category: "AI",
    faqs: [
      {
        question: "Which tokenizer is used?",
        answer: "A locally bundled byte-pair-encoding tokenizer compatible with common GPT-style vocabularies. Counts are estimates; exact counts depend on the provider's tokenizer.",
      },
      {
        question: "How are costs estimated?",
        answer: "You set input and output prices per million tokens; the tool multiplies by your token counts. No API calls are made.",
      },
    ],
  },
  {
    slug: "video-storage-calculator",
    name: "Video Storage & Bitrate Calculator",
    tagline: "Bitrate, file size and compression estimates",
    description:
      "Calculate video file sizes, required bitrates, durations and target compression settings from resolution, frame rate, duration and quality.",
    category: "Video",
    faqs: [
      {
        question: "What bitrate should I use for a given resolution?",
        answer: "The tool shows recommended bitrate ranges per resolution and frame rate, then computes the resulting file size for your duration.",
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
      "Inspect EXIF and embedded metadata in your images and remove it locally — files are never uploaded to a server.",
    category: "Privacy",
    faqs: [
      {
        question: "Are my images uploaded?",
        answer: "Never. Inspection and cleaning happen entirely in your browser. The cleaned file is generated on your device.",
      },
      {
        question: "What metadata is removed?",
        answer: "EXIF, XMP and comment segments are stripped by re-encoding the image. GPS coordinates, camera serials and timestamps are removed with them.",
      },
    ],
  },
  {
    slug: "text-diff-detector",
    name: "Text Difference & Duplicate Detector",
    tagline: "Word-level diffs and duplicate detection",
    description:
      "Compare two texts word by word, measure sentence similarity, find repeated paragraphs and download a comparison report.",
    category: "Text",
    faqs: [
      {
        question: "How is similarity measured?",
        answer: "Sentence-level Jaccard similarity over word sets, plus exact and near-duplicate paragraph detection.",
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
      "Calculate display dimensions, cinematic aspect ratios, letterboxing and cropping, with interactive visual previews and resolution conversions.",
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
