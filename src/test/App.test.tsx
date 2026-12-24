import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { routes } from '@/app/router';

describe('UtilityBox application smoke tests', () => {
  it('renders the home page with header navigation and footer', () => {
    const memoryRouter = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={memoryRouter} />);

    expect(screen.getByRole('heading', { name: 'UtilityBox' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All Tools' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeInTheDocument();
  });

  it('renders the not found page for unknown routes', () => {
    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/unknown-route'],
    });
    render(<RouterProvider router={memoryRouter} />);

    expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();
  });
});
