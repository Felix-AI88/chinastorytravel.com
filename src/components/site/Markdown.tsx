import { Marked } from "marked";

// Content is authored by staff in the admin. Raw HTML is escaped, not rendered.
const md = new Marked({ gfm: true, breaks: false });
md.use({
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const id = text.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      return `<h${depth} id="${id}">${text}</h${depth}>`;
    },
    html({ text }) {
      return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    },
    link({ href, text }) {
      const safe = /^(https?:|mailto:|\/|#)/i.test(href) ? href : "#";
      const ext = /^https?:/i.test(safe);
      return `<a href="${safe.replace(/"/g, "&quot;")}"${ext ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
    },
  },
});

export function Markdown({ source, className = "prose-cst" }: { source: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: md.parse(source) as string }} />;
}
