import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { JsonFormatterTool } from '@/features/tools/json-formatter/components/JsonFormatterTool';
import { NotFoundPage } from '@/pages/NotFoundPage';

const INSTRUCTIONS = [
  'Paste any JSON object, array, or primitive value into the JSON Input editor.',
  'Click Format JSON (2 or 4 spaces), Minify, or Validate to inspect syntax and structure.',
  'Copy the formatted output or fix any reported syntax line/column errors.',
] as const;

export default function JsonFormatterPage() {
  const tool = getToolBySlug('json-formatter');

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      instructions={INSTRUCTIONS}
      privacyNote="JSON parsing and formatting use native browser JSON.parse and JSON.stringify locally. No data is sent to any server."
    >
      <JsonFormatterTool />
    </ToolPageLayout>
  );
}
