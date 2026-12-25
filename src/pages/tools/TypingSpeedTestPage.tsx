import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { TypingSpeedTestTool } from '@/features/tools/typing-speed-test/components/TypingSpeedTestTool';
import { NotFoundPage } from '@/pages/NotFoundPage';

const INSTRUCTIONS = [
  'Select a 30-second or 60-second test duration and optionally switch to a new passage.',
  'Click into the typing box and begin typing—the countdown starts on your first character.',
  'Review your live WPM (5-character words per minute), accuracy percentage, and error count.',
] as const;

export default function TypingSpeedTestPage() {
  const tool = getToolBySlug('typing-speed-test');

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      instructions={INSTRUCTIONS}
      privacyNote="Typing speed tests run locally using built-in passages. No keystrokes are recorded or sent over the network."
    >
      <TypingSpeedTestTool />
    </ToolPageLayout>
  );
}
