import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr",
  "strong", "b", "em", "i", "u", "s", "sub", "sup", "mark", "small",
  "ul", "ol", "li",
  "blockquote", "q", "cite",
  "a",
  "img", "figure", "figcaption",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "pre", "code",
  "span", "div",
];

const ALLOWED_ATTR = [
  "href", "title", "alt", "src",
  "class", "id", "name",
  "target", "rel",
  "colspan", "rowspan",
  "style",
  "loading",
];

// ponytail: sanitize-html replaces isomorphic-dompurify (jsdom crashed on Node 20 / Vercel functions)
export function sanitizeRichText(raw: string, opts: { wideImages?: boolean } = {}): string {
  if (!raw) return "";

  let processed = sanitizeHtml(raw, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: { "*": ALLOWED_ATTR },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
  });

  processed = processed.replace(/javascript:/gi, "");
  processed = processed.replace(/vbscript:/gi, "");
  processed = processed.replace(/data:text\/html/gi, "");

  let firstImg = true;
  processed = processed.replace(/<img\b([^>]*)>/gi, (_match, attrs) => {
    const cleaned = attrs.replace(/\s+loading="[^"]*"/gi, "");
    const loading = firstImg ? "eager" : "lazy";
    firstImg = false;
    return `<img${cleaned} loading="${loading}">`;
  });

  if (opts.wideImages) {
    processed = processed.replace(/\s+style="[^"]*"/gi, '');
    processed = processed.replace(/<(?!img\b)([a-z][a-z0-9]*)\b([^>]*?)\s(width|height)="[^"]*"/gi, '<$1$2');
    processed = processed.replace(/<(div|span|p)\b[^>]*\sclass="[^"]*"/gi, '<$1');
    let prev;
    do {
      prev = processed;
      processed = processed.replace(/<(div|span)[^>]*>\s*<\/\1>/gi, '');
    } while (processed !== prev);
    processed = processed.replace(/<p>\s*<\/p>/gi, '');
    processed = processed.replace(/<p>\s*<br\s*\/?>\s*<\/p>/gi, '');
    processed = processed.replace(/<p>\s*&nbsp;\s*<\/p>/gi, '');
    processed = processed.replace(/(<br\s*\/?>\s*){2,}/gi, '<br/>');
    processed = processed.trim();
  }

  processed = processed.replace(/data-list="[^"]*"/gi, '');
  processed = processed.replace(/<span class="ql-ui"[^>]*><\/span>/gi, '');

  processed = processed.replace(
    /<ol([^>]*)>([\s\S]*?)<\/ol>/gi,
    (match, attrs, content) => {
      if (content.includes('data-list="bullet"') || content.includes("data-list='bullet'")) {
        return `<ul${attrs}>${content}</ul>`;
      }
      return match;
    }
  );

  processed = processed.replace(/<a\s+([^>]*?)>/gi, (match, attrs) => {
    if (!/rel=/i.test(attrs)) {
      return `<a ${attrs} rel="noopener noreferrer">`;
    }
    if (!/rel="[^"]*noopener/i.test(attrs) || !/rel="[^"]*noreferrer/i.test(attrs)) {
      const newRel = /rel=/i.test(attrs)
        ? attrs.replace(/rel="([^"]*)"/i, 'rel="$1 noopener noreferrer"')
        : `${attrs} rel="noopener noreferrer"`;
      return `<a ${newRel}>`;
    }
    return match;
  });

  return processed;
}