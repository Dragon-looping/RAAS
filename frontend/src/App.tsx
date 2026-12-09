import { frontendConfig } from './config/env';

export function App() {
  return (
    <main>
      <header>
        <h1>RaaS — Rickroll as a Service</h1>
        <p>Developer platform for programmable Rickroll endpoints.</p>
      </header>

      <section aria-label="Platform Status">
        <h2>Console Shell</h2>
        <p>
          Configured API Base URL: <code>{frontendConfig.apiBaseUrl}</code>
        </p>
      </section>
    </main>
  );
}

export default App;
