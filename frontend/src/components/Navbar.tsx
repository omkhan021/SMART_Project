import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 text-white font-bold text-lg">
            <BarChart3 className="w-6 h-6 text-sky-500" />
            <span>SMART</span>
            <span className="text-sky-500">Project</span>
          </Link>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <span>Social Media Analytics &amp; Research Tool</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
