import { lazy, Suspense } from 'react';
import { ToolRouteFallback } from '@/components/tools/ToolRouteFallback';

const QrGeneratorPage = lazy(() => import('@/pages/tools/QrGeneratorPage'));

export function LazyQrGeneratorPage() {
  return (
    <Suspense fallback={<ToolRouteFallback />}>
      <QrGeneratorPage />
    </Suspense>
  );
}
