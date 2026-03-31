'use client';

import { useState } from 'react';

export default function LandingPage() {
  const [loading, setLoading] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  // Show cancelled banner if Stripe redirected back
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('cancelled') === 'true' && !cancelled) {
      setCancelled(true);
    }
  }

  async function handleSubscribe() {
    setLoading(true);
    try {
      const res = await fetch('/api/checkout', { method: 'POST' });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert('Could not start checkout. Please try again.');
        setLoading(false);
      }
    } catch {
      alert('Network error. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      {/* ── Nav ── */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎬</span>
          <span className="text-xl font-bold gradient-text">ChapterAI</span>
        </div>
        <button
          onClick={handleSubscribe}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium bg-violet-600 hover:bg-violet-500 disabled:opacity-60 rounded-lg transition-colors"
        >
          {loading ? 'Loading…' : 'Get Started →'}
        </button>
      </nav>

      {/* ── Cancelled banner ── */}
      {cancelled && (
        <div className="max-w-6xl mx-auto px-6">
          <div className="bg-yellow-900/40 border border-yellow-700/50 text-yellow-300 rounded-lg px-4 py-3 text-sm">
            Payment was cancelled. No charge was made. Try again whenever you're ready.
          </div>
        </div>
      )}

      {/* ── Hero ── */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-violet-900/40 border border-violet-700/40 rounded-full px-4 py-1.5 text-sm text-violet-300 mb-8">
          <span className="inline-block w-2 h-2 rounded-full bg-green-400 pulse-dot" />
          Used by 200+ YouTubers this month
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
          Generate YouTube{' '}
          <span className="gradient-text">chapters in 15 seconds</span>
        </h1>

        <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-10">
          Stop writing timestamps by hand. Paste any YouTube URL and ChapterAI
          reads the transcript, finds topic shifts, and outputs ready-to-paste
          chapter titles — forever.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="px-8 py-4 text-lg font-bold bg-violet-600 hover:bg-violet-500 disabled:opacity-60 rounded-xl transition-all hover:scale-105 shadow-lg shadow-violet-900/50"
          >
            {loading ? 'Redirecting to Stripe…' : 'Start for $9 / month →'}
          </button>
          <a
            href="#how-it-works"
            className="px-8 py-4 text-lg font-medium border border-slate-600 hover:border-violet-500 rounded-xl transition-colors text-slate-300"
          >
            See how it works
          </a>
        </div>

        <p className="mt-4 text-sm text-slate-500">No free trial gimmicks · Cancel anytime · Instant access</p>
      </section>

      {/* ── Demo Preview ── */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="card-glow bg-slate-900/60 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-2 text-slate-500 text-sm font-mono">chapterai.app</span>
          </div>
          <div className="flex gap-3 mb-5">
            <input
              readOnly
              value="https://youtube.com/watch?v=dQw4w9WgXcQ"
              className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-slate-300 font-mono"
            />
            <div className="px-5 py-2.5 bg-violet-600 rounded-lg text-sm font-semibold whitespace-nowrap">
              Generate ✨
            </div>
          </div>
          <div className="bg-slate-800/80 rounded-xl p-4 space-y-2 font-mono text-sm">
            {[
              ['0:00', 'Introduction & What We Cover'],
              ['2:14', 'Setting Up the Development Environment'],
              ['7:38', 'Building the Core Feature'],
              ['15:02', 'Connecting to the Database'],
              ['22:55', 'Adding Stripe Payments'],
              ['31:10', 'Deploying to Vercel in 5 Minutes'],
              ['38:44', 'What to Build Next'],
            ].map(([ts, title]) => (
              <div key={ts} className="flex gap-4">
                <span className="text-violet-400 w-14 shrink-0">{ts}</span>
                <span className="text-slate-200">{title}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-3">
            <button className="flex-1 py-2.5 bg-violet-600/20 border border-violet-600/40 text-violet-300 rounded-lg text-sm font-medium hover:bg-violet-600/30 transition-colors">
              📋 Copy chapters
            </button>
            <button className="flex-1 py-2.5 bg-slate-700/40 border border-slate-600/40 text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-700/60 transition-colors">
              🐦 Tweet thread
            </button>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">How it works</h2>
        <p className="text-slate-400 text-center mb-14">Three steps, 15 seconds</p>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              icon: '🔗',
              title: 'Paste your URL',
              body: 'Copy any YouTube video link and paste it into ChapterAI. Shorts, livestream replays, long-form — all supported.',
            },
            {
              step: '02',
              icon: '🧠',
              title: 'AI reads the transcript',
              body: 'Our model reads the full video transcript, finds natural topic changes, and picks chapter-worthy moments.',
            },
            {
              step: '03',
              icon: '📋',
              title: 'Copy & paste done',
              body: 'Get a formatted timestamp list, ready to drop straight into your YouTube description. One click to copy.',
            },
          ].map(({ step, icon, title, body }) => (
            <div key={step} className="card-glow bg-slate-900/40 rounded-2xl p-6 border border-slate-700/40">
              <div className="text-xs font-bold text-violet-500 mb-3">{step}</div>
              <div className="text-3xl mb-3">{icon}</div>
              <h3 className="text-lg font-semibold mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-2 gap-6">
          {[
            { icon: '⚡', title: 'Unlimited videos', body: 'Generate chapters for as many videos as you upload each month. No per-video caps.' },
            { icon: '🌍', title: 'Auto-language detection', body: 'Works with auto-captions in English, Spanish, French, German, Portuguese, and more.' },
            { icon: '🐦', title: 'Social snippets', body: 'Get a Twitter thread draft and LinkedIn post automatically alongside your chapters.' },
            { icon: '✏️', title: 'Manual transcript fallback', body: "No captions on your video? Paste the transcript text manually and we'll still generate chapters." },
            { icon: '📦', title: 'Bulk-ready output', body: 'Clean plain-text output that works directly in YouTube Studio, Notion, or any editor.' },
            { icon: '🔒', title: 'Your data stays private', body: 'Transcripts are never stored after processing. We never sell or share your video content.' },
          ].map(({ icon, title, body }) => (
            <div key={title} className="flex gap-4 p-5 bg-slate-900/30 rounded-xl border border-slate-700/30">
              <span className="text-2xl shrink-0 mt-0.5">{icon}</span>
              <div>
                <h3 className="font-semibold mb-1">{title}</h3>
                <p className="text-slate-400 text-sm">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="max-w-lg mx-auto px-6 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
        <p className="text-slate-400 text-center mb-10">One plan. Everything included.</p>

        <div className="card-glow bg-slate-900/60 rounded-2xl p-8 border border-violet-700/40 text-center">
          <div className="inline-flex items-baseline gap-1 mb-2">
            <span className="text-5xl font-extrabold">$9</span>
            <span className="text-slate-400 text-lg">/ month</span>
          </div>
          <p className="text-slate-300 mb-8">Everything a creator needs</p>

          <ul className="text-left space-y-3 mb-8">
            {[
              'Unlimited chapter generation',
              'YouTube URL + manual transcript modes',
              'Social snippet export (Twitter, LinkedIn)',
              'All languages with auto-captions',
              'Cancel anytime — no lock-in',
              'Email support',
            ].map((feat) => (
              <li key={feat} className="flex items-center gap-3 text-sm">
                <span className="text-green-400 font-bold text-base">✓</span>
                <span className="text-slate-300">{feat}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full py-4 text-lg font-bold bg-violet-600 hover:bg-violet-500 disabled:opacity-60 rounded-xl transition-all hover:scale-[1.02] shadow-lg shadow-violet-900/50"
          >
            {loading ? 'Loading…' : 'Start now — $9/mo →'}
          </button>

          <p className="mt-4 text-xs text-slate-500">
            Billed monthly. Cancel any time in your Stripe portal.
            <br />
            Secure payment by{' '}
            <a
              href="https://stripe.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-400 hover:underline"
            >
              Stripe
            </a>
            .
          </p>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="max-w-2xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-center mb-10">Frequently asked</h2>
        <div className="space-y-6">
          {[
            {
              q: 'Does it work on any YouTube video?',
              a: "It works on any video that has captions — either manually added or YouTube's auto-generated captions. Most videos uploaded after 2020 have auto-captions. If a video doesn't, you can paste the transcript manually.",
            },
            {
              q: 'How accurate are the chapters?',
              a: 'Very accurate for well-structured videos. GPT-4o-mini reads the full transcript and identifies natural topic shifts. For fast-paced or single-topic videos, it gracefully creates broader sections.',
            },
            {
              q: 'Can I cancel anytime?',
              a: 'Yes. Your subscription is managed by Stripe. You can cancel anytime from the billing portal link in your confirmation email. No cancellation fees.',
            },
            {
              q: 'What languages are supported?',
              a: 'Any language that YouTube auto-generates captions for — English, Spanish, French, German, Portuguese, Japanese, and many more.',
            },
          ].map(({ q, a }) => (
            <details
              key={q}
              className="group bg-slate-900/40 border border-slate-700/40 rounded-xl p-5 cursor-pointer"
            >
              <summary className="font-medium text-slate-100 list-none flex justify-between items-center">
                {q}
                <span className="text-violet-400 group-open:rotate-45 transition-transform inline-block">+</span>
              </summary>
              <p className="mt-3 text-slate-400 text-sm leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-10 text-center text-slate-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-lg">🎬</span>
          <span className="font-bold gradient-text">ChapterAI</span>
        </div>
        <p>© {new Date().getFullYear()} ChapterAI · Built with Next.js + OpenAI</p>
        <p className="mt-2">
          <a href="mailto:hello@chapterai.app" className="hover:text-slate-300 transition-colors">
            hello@chapterai.app
          </a>
        </p>
      </footer>
    </div>
  );
}
