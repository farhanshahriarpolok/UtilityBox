import { lazy, Suspense } from 'react';
import { ToolRouteFallback } from '@/components/tools/ToolRouteFallback';

const UnitConverterPage = lazy(() => import('@/pages/tools/UnitConverterPage'));

export function LazyUnitConverterPage() {
  return (
    <Suspense fallback={<ToolRouteFallback />}>
      <UnitConverterPage />
    </Suspense>
  );
}
