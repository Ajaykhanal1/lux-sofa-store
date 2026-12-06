export function stripHtml(html: string): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}

export function toUnorderedList(html: string): string {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  const items: string[] = [];

  for (const child of Array.from(doc.body.children)) {
    const tag = child.tagName.toLowerCase();
    if (tag === "li" || tag === "ul" || tag === "ol") {
      for (const li of child.querySelectorAll("li")) {
        const text = li.textContent?.trim();
        if (text) items.push(text);
      }
    } else {
      const text = child.textContent?.trim();
      if (text) items.push(text);
    }
  }

  if (items.length === 0) {
    const bodyText = doc.body.textContent?.trim();
    if (!bodyText) return "";
    items.push(...bodyText.split(/\n+/).map((l) => l.trim()).filter(Boolean));
  }

  return `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
}
