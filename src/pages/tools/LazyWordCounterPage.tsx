import { lazy, Suspense } from 'react';
import { ToolRouteFallback } from '@/components/tools/ToolRouteFallback';

const WordCounterPage = lazy(() => import('@/pages/tools/WordCounterPage'));

export function LazyWordCounterPage() {
  return (
    <Suspense fallback={<ToolRouteFallback />}>
      <WordCounterPage />
    </Suspense>
  );
}
