import { lazy, Suspense } from 'react';
import { ToolRouteFallback } from '@/components/tools/ToolRouteFallback';

const JsonFormatterPage = lazy(() => import('@/pages/tools/JsonFormatterPage'));

export function LazyJsonFormatterPage() {
  return (
    <Suspense fallback={<ToolRouteFallback />}>
      <JsonFormatterPage />
    </Suspense>
  );
}
