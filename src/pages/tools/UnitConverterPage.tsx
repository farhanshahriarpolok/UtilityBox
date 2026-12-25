import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { UnitConverterTool } from '@/features/tools/unit-converter/components/UnitConverterTool';
import { NotFoundPage } from '@/pages/NotFoundPage';

const INSTRUCTIONS = [
  'Choose a measurement category: Length, Weight / Mass, Temperature, or Volume.',
  'Enter a value and select your source and target units.',
  'Use the swap button to reverse the conversion direction instantly.',
] as const;

export default function UnitConverterPage() {
  const tool = getToolBySlug('unit-converter');

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      instructions={INSTRUCTIONS}
      privacyNote="All unit conversions are computed locally in your browser with standard conversion factors and temperature formulas."
    >
      <UnitConverterTool />
    </ToolPageLayout>
  );
}
