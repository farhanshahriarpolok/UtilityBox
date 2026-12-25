export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
  readingTimeLabel: string;
}

const WORDS_PER_MINUTE = 200;

function countGraphemes(text: string): { total: number; noSpaces: number } {
  if (!text) {
    return { total: 0, noSpaces: 0 };
  }

  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    let total = 0;
    let noSpaces = 0;
    for (const { segment } of segmenter.segment(text)) {
      total += 1;
      if (!/^\s+$/u.test(segment)) {
        noSpaces += 1;
      }
    }
    return { total, noSpaces };
  }

  const chars = Array.from(text);
  const noSpaces = chars.filter((ch) => !/^\s+$/u.test(ch)).length;
  return { total: chars.length, noSpaces };
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }

  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' });
    let words = 0;
    for (const part of segmenter.segment(trimmed)) {
      if (part.isWordLike) {
        words += 1;
      }
    }
    return words;
  }

  const matches = trimmed.match(/[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }

  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'sentence' });
    let sentences = 0;
    for (const { segment } of segmenter.segment(trimmed)) {
      if (/[\p{L}\p{N}]/u.test(segment)) {
        sentences += 1;
      }
    }
    return sentences;
  }

  const parts = trimmed
    .split(/[.!?।]+/u)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));
  return parts.length > 0 ? parts.length : 1;
}

function countParagraphs(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed
    .split(/\r?\n\s*\r?\n+/u)
    .map((block) => block.trim())
    .filter(Boolean).length;
}

export function analyzeText(text: string): TextStats {
  const { total: characters, noSpaces: charactersNoSpaces } = countGraphemes(text);
  const words = countWords(text);
  const sentences = countSentences(text);
  const paragraphs = countParagraphs(text);

  if (words === 0) {
    return {
      words: 0,
      characters,
      charactersNoSpaces,
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
      readingTimeLabel: '0 min',
    };
  }

  const readingTimeMinutes = Math.ceil(words / WORDS_PER_MINUTE);
  const readingTimeLabel = words < WORDS_PER_MINUTE ? '< 1 min' : `${readingTimeMinutes} min`;

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes,
    readingTimeLabel,
  };
}
