import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ResultsPage from './pages/ResultsPage';
import Navbar from './components/Navbar';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/results/:jobId" element={<ResultsPage />} />
      </Routes>
      <footer className="border-t border-slate-800 mt-16 py-8 text-center text-slate-500 text-sm">
        <p>SMART Project &mdash; For research and analysis purposes only. Respects platform ToS.</p>
        <p className="mt-1">Public data only &bull; Rate limited &bull; Privacy preserved</p>
      </footer>
    </div>
  );
}
