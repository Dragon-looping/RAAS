import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { StatusBadge } from './components/StatusBadge';

describe('App shell', () => {
  it('renders navigation, primary heading, and configured API base URL', () => {
    render(<App />);

    expect(
      screen.getByRole('navigation', { name: /Primary navigation/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        name: /Programmable Rickroll endpoints for developer workflows/i,
      }),
    ).toBeTruthy();
    expect(screen.getByText(/http:\/\/127\.0\.0\.1:8080/i)).toBeTruthy();
    expect(screen.getByText(/Phase 1 · Shell/i)).toBeTruthy();
  });

  it('renders StatusBadge with expected label', () => {
    render(<StatusBadge label="Operational" tone="acid" dot />);
    expect(screen.getByText('Operational')).toBeTruthy();
  });
});
