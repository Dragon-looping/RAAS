import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { StatusBadge } from './components/StatusBadge';

afterEach(() => {
  cleanup();
});

describe('Frontend smoke suite', () => {
  it('renders semantic landmarks and accessible shell structure', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeTruthy();
    expect(
      screen.getByRole('navigation', { name: /Primary navigation/i }),
    ).toBeTruthy();
    expect(screen.getByRole('main')).toBeTruthy();

    const heading = screen.getByRole('heading', {
      level: 1,
      name: /Programmable Rickroll endpoints for developer workflows/i,
    });
    expect(heading).toBeTruthy();
  });

  it('renders navigation link and runtime configuration section', () => {
    render(<App />);

    const archLink = screen.getByRole('link', { name: /Architecture/i });
    expect(archLink.getAttribute('href')).toBe('#architecture');

    const runtimeRegion = screen.getByRole('region', {
      name: /Runtime configuration/i,
    });
    expect(runtimeRegion.getAttribute('id')).toBe('architecture');
    expect(screen.getByText(/http:\/\/127\.0\.0\.1:8080/i)).toBeTruthy();
    expect(screen.getByText(/Node\.js 24 · Fastify · Zod/i)).toBeTruthy();
    expect(screen.getByText(/React 19 · Vite · Tailwind v4/i)).toBeTruthy();
    expect(screen.getByText(/Phase 1 · Shell/i)).toBeTruthy();
  });

  it('renders StatusBadge variants with accessible text', () => {
    render(
      <div>
        <StatusBadge label="Operational" tone="acid" dot />
        <StatusBadge label="v0.1.0" tone="purple" />
      </div>,
    );

    expect(screen.getByText('Operational')).toBeTruthy();
    expect(screen.getByText('v0.1.0')).toBeTruthy();
  });
});
