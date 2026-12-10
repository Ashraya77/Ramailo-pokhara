import "server-only";

import sanitizeHtml from "sanitize-html";

const allowedTags = [
  "p",
  "h2",
  "h3",
  "h4",
  "strong",
  "em",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "blockquote",
  "hr",
  "a",
  "code",
  "pre",
  "br", "b", "i", "sub", "sup", "figure", "figcaption", "img", "video", "source",
  "table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td",
] as const;

export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [...allowedTags],
    allowedAttributes: {
      img: ["src", "alt", "width", "height", "loading"],
      video: ["src", "controls", "preload", "poster", "width", "height"],
      source: ["src", "type"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      ol: ["start", "reversed"],
      a: ["href", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https", "http"], video: ["https", "http"], source: ["https", "http"] },
    allowProtocolRelative: false,
    transformTags: {
      img: sanitizeHtml.simpleTransform("img", { loading: "lazy" }),
      video: sanitizeHtml.simpleTransform("video", { controls: "", preload: "metadata" }),
      a: (_tagName, attributes) => {
        const opensNewTab = attributes.target === "_blank";

        return {
          tagName: "a",
          attribs: {
            ...(attributes.href ? { href: attributes.href } : {}),
            ...(opensNewTab
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {}),
          },
        };
      },
    },
  });
}
