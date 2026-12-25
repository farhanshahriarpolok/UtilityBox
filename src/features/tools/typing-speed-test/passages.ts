export const TYPING_PASSAGES: readonly string[] = [
  'Clear interfaces help teams move faster without sacrificing reliability. Small, well-tested modules are easier to review, refactor, and maintain over time.',
  'Good utility software stays out of your way and respects your time. Fast feedback, readable typography, and predictable controls make everyday tasks feel effortless.',
  'Client-side web tools can process images, text, and structured data directly in the browser. Keeping data local reduces latency and avoids unnecessary server round-trips.',
  'Consistent keyboard navigation and visible focus indicators benefit everyone. Semantic markup ensures assistive technologies and screen readers can interpret every control accurately.',
] as const;

export function pickRandomPassage(exclude?: string): string {
  const candidates = exclude
    ? TYPING_PASSAGES.filter((p) => p !== exclude)
    : TYPING_PASSAGES;
  const pool = candidates.length > 0 ? candidates : TYPING_PASSAGES;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? TYPING_PASSAGES[0]!;
}
