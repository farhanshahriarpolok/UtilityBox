import { lazy, Suspense } from 'react';
import { ToolRouteFallback } from '@/components/tools/ToolRouteFallback';

const AgeCalculatorPage = lazy(() => import('@/pages/tools/AgeCalculatorPage'));

export function LazyAgeCalculatorPage() {
  return (
    <Suspense fallback={<ToolRouteFallback />}>
      <AgeCalculatorPage />
    </Suspense>
  );
}
