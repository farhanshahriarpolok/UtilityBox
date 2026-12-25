import { lazy, Suspense } from 'react';
import { ToolRouteFallback } from '@/components/tools/ToolRouteFallback';

const TypingSpeedTestPage = lazy(() => import('@/pages/tools/TypingSpeedTestPage'));

export function LazyTypingSpeedTestPage() {
  return (
    <Suspense fallback={<ToolRouteFallback />}>
      <TypingSpeedTestPage />
    </Suspense>
  );
}
