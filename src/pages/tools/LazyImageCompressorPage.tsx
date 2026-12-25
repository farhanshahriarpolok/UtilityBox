import { lazy, Suspense } from 'react';
import { ToolRouteFallback } from '@/components/tools/ToolRouteFallback';

const ImageCompressorPage = lazy(() => import('@/pages/tools/ImageCompressorPage'));

export function LazyImageCompressorPage() {
  return (
    <Suspense fallback={<ToolRouteFallback />}>
      <ImageCompressorPage />
    </Suspense>
  );
}
