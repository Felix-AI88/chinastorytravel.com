/** Keyword-based FAQ matcher used when no AI provider is configured (and as AI context). */
const STOP = new Set("a an the is are do does i we you to for of in on and or my our can how what when where which with be it this that there your me".split(" "));
const tokens = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

export function matchFaq(question: string, faqs: { q: string; a: string }[]) {
  const qt = new Set(tokens(question));
  let best: { score: number; f?: { q: string; a: string } } = { score: 0 };
  for (const f of faqs) {
    const ft = tokens(f.q + " " + f.a);
    let score = 0;
    for (const w of new Set(ft)) if (qt.has(w) || [...qt].some((x) => x.length > 4 && w.startsWith(x.slice(0, 5)))) score += ft.slice(0, 12).includes(w) ? 2 : 1;
    if (score > best.score) best = { score, f };
  }
  return best.score >= 2 ? best.f! : null;
}
