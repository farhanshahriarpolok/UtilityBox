import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { ImageCompressorTool } from '@/features/tools/image-compressor/components/ImageCompressorTool';
import { NotFoundPage } from '@/pages/NotFoundPage';

const INSTRUCTIONS = [
  'Upload or drag and drop a JPEG, PNG, or WebP image (up to 20 MB and 40 megapixels).',
  'Choose your target output format (WebP, JPEG, or PNG) and adjust the quality slider for lossy formats.',
  'Click Compress Image to compare file sizes and previews, then download your compressed image.',
] as const;

export default function ImageCompressorPage() {
  const tool = getToolBySlug('image-compressor');

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      instructions={INSTRUCTIONS}
      privacyNote="All image decoding and compression runs locally in your browser using Canvas APIs. Your images are never uploaded to any server."
    >
      <ImageCompressorTool />
    </ToolPageLayout>
  );
}
