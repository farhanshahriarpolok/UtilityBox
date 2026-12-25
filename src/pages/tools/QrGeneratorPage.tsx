import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { QrGeneratorTool } from '@/features/tools/qr-generator/components/QrGeneratorTool';
import { NotFoundPage } from '@/pages/NotFoundPage';

const INSTRUCTIONS = [
  'Enter a URL, contact snippet, or plain text (up to 2,000 characters).',
  'Adjust size, error correction level, and foreground/background colors while keeping high contrast.',
  'Download your QR code as a crisp PNG or scalable SVG file.',
] as const;

export default function QrGeneratorPage() {
  const tool = getToolBySlug('qr-generator');

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      instructions={INSTRUCTIONS}
      privacyNote="QR codes are rendered locally in your browser. Your text or URLs are never sent to external QR services."
    >
      <QrGeneratorTool />
    </ToolPageLayout>
  );
}
