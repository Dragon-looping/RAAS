import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';

export function App() {
  return (
    <div className="min-h-screen bg-charcoal-950 text-zinc-100">
      <Navbar />
      <HomePage />
    </div>
  );
}

export default App;
