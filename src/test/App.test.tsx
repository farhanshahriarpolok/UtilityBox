import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { routes } from '@/app/router';
import { TOOL_CATEGORIES, TOOLS } from '@/config/tools';

function renderAt(initialEntry: string) {
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [initialEntry],
  });
  const utils = render(
    <AppProviders>
      <RouterProvider router={memoryRouter} />
    </AppProviders>,
  );
  return { ...utils, memoryRouter };
}

describe('UtilityBox Phase 1 UI & Routing', () => {
  it('renders the home page with hero, 8 tools, 5 categories, and landmarks', () => {
    renderAt('/');

    expect(
      screen.getByRole('link', { name: 'Skip to main content' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Everyday utility tools, fast and right in your browser/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();

    for (const tool of TOOLS) {
      expect(screen.getByRole('heading', { name: tool.name })).toBeInTheDocument();
    }
    for (const category of TOOL_CATEGORIES) {
      expect(screen.getByRole('heading', { name: category.label })).toBeInTheDocument();
    }
  });

  it('filters tools by search query, category, and handles empty state', async () => {
    const user = userEvent.setup();
    renderAt('/tools');

    expect(screen.getByText(/Showing/i)).toHaveTextContent('8 tools');

    const searchInput = screen.getByRole('searchbox', {
      name: 'Filter tools by name or description',
    });
    await user.type(searchInput, 'JSON');
    expect(screen.getByText(/Showing/i)).toHaveTextContent('1 tool');
    expect(screen.getByRole('heading', { name: 'JSON Formatter' })).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'zzzz-no-match');
    expect(
      screen.getByRole('heading', { name: 'No matching tools found' }),
    ).toBeInTheDocument();

    const clearButtons = screen.getAllByRole('button', { name: 'Clear filters' });
    await user.click(clearButtons[0]!);
    expect(screen.getByText(/Showing/i)).toHaveTextContent('8 tools');

    await user.click(screen.getByRole('button', { name: 'Image Tools' }));
    expect(screen.getByText(/Showing/i)).toHaveTextContent('2 tools');
  });

  it('renders categories page and individual tool placeholder routes', async () => {
    renderAt('/categories');
    for (const category of TOOL_CATEGORIES) {
      expect(screen.getByRole('heading', { name: category.label })).toBeInTheDocument();
    }

    cleanup();

    await act(async () => {
      renderAt('/tools/json-formatter');
    });
    expect(
      await screen.findByRole('heading', { name: 'JSON Formatter', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Available').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: 'Format JSON' })).toBeInTheDocument();
  });

  it('renders the not found page for unknown routes and unknown tools', () => {
    renderAt('/unknown-route');
    expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();

    cleanup();

    renderAt('/tools/nonexistent-tool');
    expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();
  });

  it('closes mobile menu on Escape and returns focus to toggle button', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const toggleButton = screen.getByRole('button', { name: 'Open navigation menu' });
    await user.click(toggleButton);

    expect(
      screen.getByRole('navigation', { name: 'Mobile navigation' }),
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(
      screen.queryByRole('navigation', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();
    expect(toggleButton).toHaveFocus();
  });

  it('creates history entries for category selections but replaces on search typing', async () => {
    const user = userEvent.setup();
    const { memoryRouter } = renderAt('/tools');

    await user.click(screen.getByRole('button', { name: 'Image Tools' }));
    expect(memoryRouter.state.location.search).toBe('?category=image');

    await user.click(screen.getByRole('button', { name: 'Developer Tools' }));
    expect(memoryRouter.state.location.search).toBe('?category=developer');
    expect(screen.getByText(/Showing/i)).toHaveTextContent('1 tool');

    await user.type(
      screen.getByRole('searchbox', { name: 'Filter tools by name or description' }),
      'JSON',
    );
    expect(memoryRouter.state.location.search).toBe('?q=JSON&category=developer');

    await act(async () => {
      await memoryRouter.navigate(-1);
    });
    expect(memoryRouter.state.location.search).toBe('?category=image');
    expect(screen.getByText(/Showing/i)).toHaveTextContent('2 tools');
  });
});
