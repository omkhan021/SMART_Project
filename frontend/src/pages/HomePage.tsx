import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, AlertCircle, Loader2 } from 'lucide-react';
import { startAnalysis } from '../api/client';
import { parseUrlPlatform } from '../utils/platform';

const PLATFORM_BADGES = [
  { name: 'Twitter / X', color: 'bg-slate-700', symbol: '𝕏' },
  { name: 'Instagram', color: 'bg-gradient-to-r from-purple-600 to-pink-500', symbol: '📷' },
  { name: 'TikTok', color: 'bg-slate-800 border border-slate-600', symbol: '🎵' },
  { name: 'Facebook', color: 'bg-blue-700', symbol: 'f' },
  { name: 'Threads', color: 'bg-slate-800 border border-slate-600', symbol: '@' },
  { name: 'Truth Social', color: 'bg-red-700', symbol: 'T' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const detectedPlatform = parseUrlPlatform(url);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setError('');
    setLoading(true);

    try {
      const result = await startAnalysis(url.trim());
      navigate(`/results/${result.jobId}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || 'Failed to start analysis. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      {/* Hero */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 text-sky-400 text-sm px-4 py-1.5 rounded-full mb-6">
          <span className="w-2 h-2 bg-sky-400 rounded-full animate-pulse" />
          Powered by AI Sentiment Analysis
        </div>
        <h1 className="text-5xl font-bold bg-gradient-to-r from-white via-sky-200 to-sky-500 bg-clip-text text-transparent mb-4 leading-tight">
          Analyze Social Media
          <br />Sentiment &amp; Demographics
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
          Paste any public post URL from Instagram, Twitter, TikTok, Facebook, Threads, or Truth Social.
          Get instant sentiment analysis, demographic insights, and exportable reports.
        </p>
      </div>

      {/* Input Form */}
      <div className="glass-card p-8 mb-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Post / Thread / Reel URL
            </label>
            <div className="relative">
              <input
                type="url"
                value={url}
                onChange={(e) => { setUrl(e.target.value); setError(''); }}
                placeholder="https://www.instagram.com/p/... or https://x.com/... or https://www.tiktok.com/@..."
                className="w-full bg-slate-800/80 border border-slate-600 focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                           rounded-lg px-4 py-3.5 text-slate-100 placeholder-slate-500 outline-none transition-all pr-32"
                disabled={loading}
              />
              {detectedPlatform && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <span className="bg-sky-500/20 text-sky-400 text-xs border border-sky-500/30 px-2 py-1 rounded-full capitalize">
                    {detectedPlatform}
                  </span>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg p-3 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary w-full justify-center py-4 text-base" disabled={loading || !url.trim()}>
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Starting Analysis...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Analyze Comments
              </>
            )}
          </button>
        </form>
      </div>

      {/* Platform badges */}
      <div className="flex flex-wrap gap-2 justify-center mb-12">
        {PLATFORM_BADGES.map((p) => (
          <span key={p.name} className={`${p.color} text-white text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5`}>
            <span>{p.symbol}</span>
            {p.name}
          </span>
        ))}
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        {[
          { icon: '🎯', title: 'AI Sentiment Analysis', desc: 'GPT-powered analysis of every comment — positive, negative, or neutral with confidence scores' },
          { icon: '👥', title: 'Demographic Insights', desc: 'Gender, age range, and geographic location inference from commenter profiles' },
          { icon: '📊', title: 'Interactive Charts', desc: 'Sentiment distribution, keyword clouds, location maps, and timeline charts' },
        ].map((f) => (
          <div key={f.title} className="glass-card p-5">
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="font-semibold text-white mb-1">{f.title}</h3>
            <p className="text-sm text-slate-400">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Terms notice */}
      <div className="text-center text-xs text-slate-500 space-y-1 border-t border-slate-800 pt-6">
        <p>⚖️ This tool is for research and analysis purposes only. By using it, you agree to our terms of service.</p>
        <p>🔒 Only publicly visible data is collected. No personally identifiable information is stored beyond what is publicly visible.</p>
        <p>⏱️ Rate limited to prevent abuse. Respects platform terms of service and robots.txt.</p>
      </div>
    </div>
  );
}
