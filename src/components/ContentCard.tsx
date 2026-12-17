import Link from "next/link";
import type { ArticleRow, AiToolRow, AiModelRow } from "@/lib/content";
import { articlePath } from "@/lib/content";

function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function ArticleCard({ article }: { article: ArticleRow }) {
  const href = articlePath(article);
  return (
    <article className="content-card">
      <Link href={href} className="content-card-link" aria-label={article.title}>
        {article.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverUrl}
            alt=""
            className="content-card-image"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="content-card-image content-card-image-placeholder" aria-hidden="true">
            <span className="content-card-placeholder-mark">C</span>
          </div>
        )}
        <div className="content-card-body">
          <div className="content-card-meta">
            {article.category && <span className="content-card-category">{article.category}</span>}
            {article.publishedAt && <time dateTime={new Date(article.publishedAt).toISOString()}>{formatDate(article.publishedAt)}</time>}
          </div>
          <h3 className="content-card-title">{article.title}</h3>
          {article.excerpt && <p className="content-card-excerpt">{article.excerpt}</p>}
          <span className="content-card-read">
            {article.readingMinutes} min read
            {article.sourceName ? ` · ${article.sourceName}` : ""}
          </span>
        </div>
      </Link>
    </article>
  );
}

export function AiToolCard({ tool }: { tool: AiToolRow }) {
  return (
    <article className="content-card">
      <Link href={`/ai-tools/${tool.slug}`} className="content-card-link" aria-label={tool.name}>
        <div className="content-card-body">
          <div className="content-card-meta">
            {tool.category && <span className="content-card-category">{tool.category}</span>}
            <span className="content-card-pricing">{tool.pricingModel}</span>
          </div>
          <h3 className="content-card-title">{tool.name}</h3>
          {tool.organization && <p className="content-card-org">{tool.organization}</p>}
          {tool.description && <p className="content-card-excerpt">{tool.description}</p>}
          <div className="content-card-badges">
            {tool.freeTier && <span className="content-badge">Free tier</span>}
            {tool.openSource && <span className="content-badge">Open source</span>}
            {tool.offline && <span className="content-badge">Offline</span>}
            {tool.browserBased && <span className="content-badge">Browser-based</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}

export function AiModelCard({ model }: { model: AiModelRow }) {
  return (
    <article className="content-card">
      <Link href={`/ai-models/${model.slug}`} className="content-card-link" aria-label={model.name}>
        <div className="content-card-body">
          <div className="content-card-meta">
            {model.organization && <span className="content-card-category">{model.organization}</span>}
            {model.parameters && <span className="content-card-pricing">{model.parameters}</span>}
          </div>
          <h3 className="content-card-title">{model.name}</h3>
          {model.description && <p className="content-card-excerpt">{model.description}</p>}
          <div className="content-card-badges">
            {model.openSource && <span className="content-badge">Open source</span>}
            {model.reasoning && <span className="content-badge">Reasoning</span>}
            {model.coding && <span className="content-badge">Coding</span>}
            {model.imageGeneration && <span className="content-badge">Image gen</span>}
            {model.videoGeneration && <span className="content-badge">Video gen</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}
