import { lazy, Suspense } from 'react';
import { ToolRouteFallback } from '@/components/tools/ToolRouteFallback';

const ImageResizerPage = lazy(() => import('@/pages/tools/ImageResizerPage'));

export function LazyImageResizerPage() {
  return (
    <Suspense fallback={<ToolRouteFallback />}>
      <ImageResizerPage />
    </Suspense>
  );
}
