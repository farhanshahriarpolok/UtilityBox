import { createBrowserRouter } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { AboutPage } from '@/pages/AboutPage';
import { CategoriesPage } from '@/pages/CategoriesPage';
import { ContactPage } from '@/pages/ContactPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { TermsPage } from '@/pages/TermsPage';
import { ToolPlaceholderPage } from '@/pages/ToolPlaceholderPage';
import { LazyAgeCalculatorPage } from '@/pages/tools/LazyAgeCalculatorPage';
import { LazyImageCompressorPage } from '@/pages/tools/LazyImageCompressorPage';
import { LazyImageResizerPage } from '@/pages/tools/LazyImageResizerPage';
import { LazyJsonFormatterPage } from '@/pages/tools/LazyJsonFormatterPage';
import { LazyQrGeneratorPage } from '@/pages/tools/LazyQrGeneratorPage';
import { LazyTypingSpeedTestPage } from '@/pages/tools/LazyTypingSpeedTestPage';
import { LazyUnitConverterPage } from '@/pages/tools/LazyUnitConverterPage';
import { LazyWordCounterPage } from '@/pages/tools/LazyWordCounterPage';
import { ToolsPage } from '@/pages/ToolsPage';

export const routes = [
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'tools', element: <ToolsPage /> },
      { path: 'tools/image-compressor', element: <LazyImageCompressorPage /> },
      { path: 'tools/image-resizer', element: <LazyImageResizerPage /> },
      { path: 'tools/qr-generator', element: <LazyQrGeneratorPage /> },
      { path: 'tools/word-counter', element: <LazyWordCounterPage /> },
      { path: 'tools/json-formatter', element: <LazyJsonFormatterPage /> },
      { path: 'tools/age-calculator', element: <LazyAgeCalculatorPage /> },
      { path: 'tools/unit-converter', element: <LazyUnitConverterPage /> },
      { path: 'tools/typing-speed-test', element: <LazyTypingSpeedTestPage /> },
      { path: 'tools/:slug', element: <ToolPlaceholderPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      { path: 'terms', element: <TermsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
