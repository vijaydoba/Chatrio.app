import React, { useEffect, useMemo, useState } from "react";
import { useParams, NavLink, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { POSTS, Post, POST_REDIRECTS, CATEGORY_TO_SLUG } from "../data/posts";
import { getPostKeywords, relatedPostScore, getPostTagChips } from "../data/blog-topics";

function readingTime(html: string): number {
  const words = html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function seoTitle(title: string): string {
  const SUFFIX = " | Chatrio";
  const MAX_TOTAL_LENGTH = 60;
  if ((title + SUFFIX).length <= MAX_TOTAL_LENGTH) return title + SUFFIX;

  // Title alone fits — drop the brand suffix rather than mid-word-truncating
  // the title to make room for it (a cut title + "…" + brand reads as broken).
  if (title.length <= MAX_TOTAL_LENGTH) return title;

  const cut = title.slice(0, MAX_TOTAL_LENGTH - 1).trimEnd();
  const lastSpace = cut.lastIndexOf(" ");
  const short = lastSpace > MAX_TOTAL_LENGTH * 0.6 ? cut.slice(0, lastSpace) : cut;
  return short + "…";
}

export function seoDescription(description: string): string {
  const MAX_LENGTH = 155;
  const clean = description.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_LENGTH) return clean;

  const cut = clean.slice(0, MAX_LENGTH - 1).trimEnd();
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > MAX_LENGTH * 0.7 ? cut.slice(0, lastSpace) : cut}…`;
}

type ImageDimensions = { width: number; height: number };

// Article bodies are stored as HTML strings, so React cannot add intrinsic
// dimensions to their images for us. Supplying the real aspect ratios here
// lets the browser reserve space before each image downloads, preventing CLS.
function articleImageDimensions(src: string): ImageDimensions | undefined {
  if (/\/images\/portraits\/girl-[^/]+\.png$/.test(src)) return { width: 1000, height: 1000 };
  if (/\/images\/hero-(?:36-questions|green-flags|micro-connections|conversation-games|good-goodbye)\.jpg$/.test(src)) {
    return { width: 940, height: 627 };
  }
  if (/\/images\/hero-[^/]+\.png$/.test(src)) return { width: 1200, height: 630 };

  const imageNumber = src.match(/\/images\/image(\d*)\.png$/)?.[1];
  if (imageNumber === undefined) return undefined;
  if (imageNumber === "" || imageNumber === "10") return { width: 1536, height: 1024 };

  const number = Number(imageNumber);
  if ([2, 3, 5, 6, 7, 8, 9].includes(number)) return { width: 400, height: 266 };
  if (number === 4) return { width: 266, height: 400 };
  if ([11, 12].includes(number)) return { width: 400, height: 218 };
  if (number === 13) return { width: 1024, height: 559 };
  if (number >= 14 && number <= 18) return { width: 1200, height: 630 };
  if (number >= 19 && number <= 22) return { width: 1600, height: 900 };
  if (number === 23) return { width: 1059, height: 556 };
  return undefined;
}

export function stabilizeArticleImages(html: string): string {
  return html.replace(/<img\b([^>]*)>/gi, (tag, attributes: string) => {
    const src = attributes.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    const dimensions = src ? articleImageDimensions(src) : undefined;
    if (!dimensions) return tag;

    const width = /\bwidth=/i.test(attributes) ? "" : ` width="${dimensions.width}"`;
    const height = /\bheight=/i.test(attributes) ? "" : ` height="${dimensions.height}"`;
    const loading = /\bloading=/i.test(attributes) ? "" : ' loading="lazy"';
    const decoding = /\bdecoding=/i.test(attributes) ? "" : ' decoding="async"';
    return `<img${attributes}${width}${height}${loading}${decoding}>`;
  });
}

function prerenderedArticleHtml(slug: string | undefined): string | null {
  if (!slug || typeof document === "undefined") return null;
  const existing = document.querySelector<HTMLElement>(
    `.post-body[data-blog-slug="${slug}"]`
  );
  return existing?.innerHTML || null;
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const post: Post | undefined = POSTS.find((p) => p.slug === slug);
  // Production HTML already contains the article body. Seed the first client
  // render from that markup so hydration does not replace a full article with
  // "Loading article…" before the content asset is fetched again.
  const [rawContentHtml, setRawContentHtml] = useState<string | null>(() =>
    prerenderedArticleHtml(post?.slug)
  );
  const [contentError, setContentError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const postKeywords = useMemo(() => (post ? getPostKeywords(post) : []), [post]);
  // Chips: qualifying tags link to their indexable /blog/tag hub; thin tags fall
  // back to a (non-indexable) blog search so they still aid discovery.
  const tagChips = useMemo(() => (post ? getPostTagChips(post).slice(0, 6) : []), [post]);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    return POSTS.filter((candidate) => candidate.slug !== post.slug)
      .map((candidate) => ({
        candidate,
        score: relatedPostScore(post, candidate),
      }))
      .sort(
        (a, b) =>
          b.score - a.score ||
          (a.candidate.date < b.candidate.date ? 1 : -1)
      )
      .slice(0, 3)
      .map(({ candidate }) => candidate);
  }, [post]);

  useEffect(() => {
    if (!post) return;

    const controller = new AbortController();
    setContentError(false);

    fetch(`/blog-content/${encodeURIComponent(post.slug)}.html`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Article content request failed: ${response.status}`);
        }
        return response.text();
      })
      .then((html) => setRawContentHtml(html))
      .catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setContentError(true);
      });

    return () => controller.abort();
  }, [post, retryCount]);

  const contentHtml = useMemo(
    () => stabilizeArticleImages(rawContentHtml || ""),
    [rawContentHtml]
  );

  // Consolidated duplicate posts: redirect old slugs to their canonical keeper.
  if (slug && POST_REDIRECTS[slug]) {
    return <Navigate to={`/blog/${POST_REDIRECTS[slug]}`} replace />;
  }

  if (!post) {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 12 }}>
        <Helmet>
          <title>Article Not Found | Chatrio</title>
          <meta name="description" content="The requested Chatrio article could not be found." />
          <meta name="robots" content="noindex,follow" />
        </Helmet>
        <h1>Article not found</h1>
        <p>The article may have moved or the address may be incorrect.</p>
        <NavLink to="/blog">← Back to Blog</NavLink>
      </div>
    );
  }

  const canonicalUrl = `https://chatrio.app/blog/${post.slug}`;
  const ogImage = post.thumbnail ? `https://chatrio.app/${String(post.thumbnail).replace(/^\/?/, "")}` : "https://chatrio.app/branding/chatrio-icon-512-2026.png";
  const metaDescription = seoDescription(post.excerpt);
  const mins = rawContentHtml ? readingTime(contentHtml) : null;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 12 }}>
      <Helmet>
        <title>{seoTitle(post.seoTitle ?? post.title)}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="article:published_time" content={post.date} />
        <meta property="article:section" content={post.category} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={metaDescription} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": post.title,
          "description": metaDescription,
          "keywords": postKeywords.join(", "),
          "image": {
            "@type": "ImageObject",
            "url": ogImage,
            "width": post.thumbnail ? 1200 : 512,
            "height": post.thumbnail ? 630 : 512
          },
          "datePublished": post.date,
          "dateModified": post.updated || post.date,
          "url": canonicalUrl,
          "author": {
            "@type": "Person",
            "name": "Kathrin Vogel",
            "url": "https://chatrio.app/author/kathrin-vogel",
            "jobTitle": "Writer & Editor",
            "worksFor": { "@type": "Organization", "name": "Chatrio", "url": "https://chatrio.app" },
            "description": "Kathrin Vogel writes about anonymous chat, online safety, and digital connection for Chatrio."
          },
          "publisher": {
            "@type": "Organization",
            "name": "Chatrio",
            "url": "https://chatrio.app",
            "logo": { "@type": "ImageObject", "url": "https://chatrio.app/branding/chatrio-icon-512-2026.png", "width": 512, "height": 512 }
          },
          "mainEntityOfPage": { "@type": "WebPage", "@id": canonicalUrl }
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://chatrio.app/" },
            { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://chatrio.app/blog" },
            { "@type": "ListItem", "position": 3, "name": post.category, "item": `https://chatrio.app/blog/${CATEGORY_TO_SLUG[post.category] ?? String(post.category).toLowerCase()}` },
            { "@type": "ListItem", "position": 4, "name": post.title, "item": canonicalUrl }
          ]
        })}</script>
      </Helmet>
      <NavLink to="/blog">← Back to Blog</NavLink>

      <h1 style={{ marginTop: 12 }}>{post.title}</h1>
      <div className="blog-meta-row">
        <span>By <NavLink to="/author/kathrin-vogel" className="post-author-link" rel="author">Kathrin Vogel</NavLink></span>
        <span>·</span>
        <span>{post.date}</span>
        <span>·</span>
        <span>{post.category}</span>
        {mins !== null && (
          <>
            <span>·</span>
            <span className="post-read-time">{`${mins} min read`}</span>
          </>
        )}
      </div>

      {tagChips.length > 0 && (
        <nav className="post-topic-tags" aria-label="Article topics">
          <span className="post-topic-label">Explore topics:</span>
          {tagChips.map((chip) => (
            <NavLink
              key={chip.slug}
              to={chip.hub ? `/blog/tag/${chip.slug}` : `/blog?search=${encodeURIComponent(chip.label)}`}
              className="post-topic-chip"
              // Hub chips are indexable taxonomy pages — follow them. Search-result
              // chips point at thin /blog?search=… views (noindex, canonical→/blog),
              // so keep crawlers from discovering and wasting budget on them.
              rel={chip.hub ? undefined : "nofollow"}
            >
              {chip.label}
            </NavLink>
          ))}
        </nav>
      )}

      {contentError ? (
        <div className="post-content-state" role="alert">
          <p>The article body could not be loaded.</p>
          <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
            Try again
          </button>
        </div>
      ) : rawContentHtml === null ? (
        <div className="post-content-state" role="status">
          Loading article…
        </div>
      ) : (
        <div
          className="post-body google-anno-skip"
          data-blog-slug={post.slug}
          style={{ lineHeight: 1.8, opacity: 0.95 }}
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
      )}

      <aside
        className="post-cta"
        aria-label="Try Chatrio"
        style={{
          marginTop: 40,
          padding: "24px 20px",
          borderRadius: 16,
          border: "1px solid var(--border, #e2e8f0)",
          background: "var(--surface-2, rgba(236,72,153,0.06))",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontSize: "1.25rem", fontWeight: 700, margin: "0 0 6px" }}>
          Ready to start a conversation?
        </h2>
        <p style={{ margin: "0 0 16px", opacity: 0.85 }}>
          No sign-up, fully anonymous. Pick how you want to connect:
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
          <NavLink to="/chat" className="post-cta-btn">Free anonymous text chat →</NavLink>
          <NavLink to="/video-chat" className="post-cta-btn">Random video chat with strangers →</NavLink>
          <NavLink to="/circles" className="post-cta-btn">Meet people near you →</NavLink>
        </div>
      </aside>

      <aside className="post-author-box" aria-label="About the author">
        <div className="post-author-avatar" aria-hidden="true">K</div>
        <div>
          <div className="post-author-name"><NavLink to="/author/kathrin-vogel" className="post-author-link" rel="author">Kathrin Vogel</NavLink></div>
          <p className="post-author-bio">
            {"Kathrin Vogel writes and edits Chatrio's guides on anonymous chat, online safety, and digital connection. She covers how people actually meet and talk to strangers online, grounded in first-hand experience building and running Chatrio since 2025. Every article here is written and reviewed against our "}
            <NavLink to="/editorial-standards">editorial standards</NavLink>.
          </p>
        </div>
      </aside>

      {relatedPosts.length > 0 && (
        <nav aria-label="Related posts" style={{ marginTop: 48, borderTop: "1px solid var(--border, #e2e8f0)", paddingTop: 32 }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: 16 }}>You May Also Like</h2>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            {relatedPosts.map((p) => {
              const sharedKeyword =
                getPostKeywords(p).find((keyword) => postKeywords.includes(keyword)) ||
                p.category;
              return (
                <li key={p.slug} className="post-related-card">
                  <NavLink to={`/blog/${p.slug}`} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
                    <div className="post-related-topic">{sharedKeyword}</div>
                    <div className="post-related-title">{p.title}</div>
                    <p className="post-related-excerpt">{seoDescription(p.excerpt)}</p>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
