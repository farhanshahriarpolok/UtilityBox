import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { AgeCalculatorTool } from '@/features/tools/age-calculator/components/AgeCalculatorTool';
import { NotFoundPage } from '@/pages/NotFoundPage';

const INSTRUCTIONS = [
  'Select your date of birth using the calendar input.',
  'View your exact age in calendar years, months, and days, plus total days lived.',
  'Check the countdown to your next birthday, including leap-year date handling.',
] as const;

export default function AgeCalculatorPage() {
  const tool = getToolBySlug('age-calculator');

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      instructions={INSTRUCTIONS}
      privacyNote="Age calculations run locally using calendar date arithmetic in your browser. Your birth date is never stored or transmitted."
    >
      <AgeCalculatorTool />
    </ToolPageLayout>
  );
}
