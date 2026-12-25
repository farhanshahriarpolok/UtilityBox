import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { WordCounterTool } from '@/features/tools/word-counter/components/WordCounterTool';
import { NotFoundPage } from '@/pages/NotFoundPage';

const INSTRUCTIONS = [
  'Type or paste any text into the editor to see live word, character, sentence, and paragraph counts.',
  'Use the grapheme-aware and Intl.Segmenter counters for multilingual text, Bangla, and emoji.',
  'Copy your text or clear the editor at any time.',
] as const;

export default function WordCounterPage() {
  const tool = getToolBySlug('word-counter');

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      instructions={INSTRUCTIONS}
      privacyNote="All text analysis happens instantaneously in your browser. Your text is never transmitted or stored remotely."
    >
      <WordCounterTool />
    </ToolPageLayout>
  );
}
