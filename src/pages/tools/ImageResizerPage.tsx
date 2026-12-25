import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { ImageResizerTool } from '@/features/tools/image-resizer/components/ImageResizerTool';
import { NotFoundPage } from '@/pages/NotFoundPage';

const INSTRUCTIONS = [
  'Upload or drag and drop a JPEG, PNG, or WebP image (up to 20 MB and 40 megapixels).',
  'Enter custom width/height dimensions or select a preset, with aspect ratio lock enabled or disabled.',
  'Choose an output format (PNG or WebP preserves transparency) and click Resize Image to preview and download.',
] as const;

export default function ImageResizerPage() {
  const tool = getToolBySlug('image-resizer');

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      instructions={INSTRUCTIONS}
      privacyNote="All image decoding and resizing runs locally in your browser via Canvas APIs. No image is ever uploaded."
    >
      <ImageResizerTool />
    </ToolPageLayout>
  );
}
