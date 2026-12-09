import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App shell', () => {
  it('renders the RaaS heading and configured API base URL', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /RaaS — Rickroll as a Service/i }),
    ).toBeTruthy();
    expect(screen.getByText(/http:\/\/127\.0\.0\.1:8080/i)).toBeTruthy();
  });
});
