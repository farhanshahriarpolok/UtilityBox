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
import { LazyImageCompressorPage } from '@/pages/tools/LazyImageCompressorPage';
import { ToolsPage } from '@/pages/ToolsPage';

export const routes = [
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'tools', element: <ToolsPage /> },
      { path: 'tools/image-compressor', element: <LazyImageCompressorPage /> },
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
