import { describe, expect, it } from 'vitest';
import { analyzeText } from '@/features/tools/word-counter/engine';

describe('word counter engine', () => {
  it('handles empty and whitespace-only input', () => {
    expect(analyzeText('')).toEqual({
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
      readingTimeLabel: '0 min',
    });

    expect(analyzeText('   \n\n  ')).toMatchObject({
      words: 0,
      sentences: 0,
      paragraphs: 0,
      readingTimeLabel: '0 min',
    });
  });

  it('counts English words, multiple spaces, newlines, and reading time', () => {
    const sample = 'Hello   world!\n\nThis is   a second paragraph. And another sentence?';
    const result = analyzeText(sample);

    expect(result.words).toBe(10);
    expect(result.paragraphs).toBe(2);
    expect(result.sentences).toBe(3);
    expect(result.readingTimeLabel).toBe('< 1 min');
  });

  it('handles Bangla text, Unicode, and emoji graphemes accurately', () => {
    const bangla = 'আমি বাংলায় গান গাই।';
    const banglaStats = analyzeText(bangla);
    expect(banglaStats.words).toBe(4);
    expect(banglaStats.sentences).toBe(1);

    const emojiText = 'Hello 👋🏽 world 🚀';
    const emojiStats = analyzeText(emojiText);
    expect(emojiStats.words).toBe(2);
    expect(emojiStats.characters).toBe(15);
    expect(emojiStats.charactersNoSpaces).toBe(12);
  });
});
