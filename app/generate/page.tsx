'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Chapter {
  timestamp: string;
  title: string;
}

type Tab = 'url' | 'manual';
type OutputTab = 'chapters' | 'tweet' | 'description';

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={copy}
      className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-violet-600/20 hover:bg-violet-600/40 border border-violet-600/40 text-violet-300 rounded-lg transition-colors"
    >
      {copied ? '✓ Copied!' : `📋 ${label}`}
    </button>
  );
}

export default function GeneratePage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [accessGranted, setAccessGranted] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  // Input state
  const [inputTab, setInputTab] = useState<Tab>('url');
  const [url, setUrl] = useState('');
  const [manualTranscript, setManualTranscript] = useState('');

  // Output state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chaptersText, setChaptersText] = useState('');
  const [tweetSnippet, setTweetSnippet] = useState('');
  const [descriptionText, setDescriptionText] = useState('');
  const [outputTab, setOutputTab] = useState<OutputTab>('chapters');

  // Access gate — check localStorage for valid session
  useEffect(() => {
    const raw = localStorage.getItem('chapterai_access');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        // Simple check: must be less than 35 days old
        const age = Date.now() - (parsed.grantedAt ?? 0);
        if (age < 35 * 24 * 60 * 60 * 1000) {
          setEmail(parsed.email ?? '');
          setAccessGranted(true);
          setCheckingAccess(false);
          return;
        }
      } catch {
        // corrupted, fall through
      }
    }
    // No valid access — redirect to home
    router.replace('/?redirect=generate');
  }, [router]);

  async function generate() {
    setError('');
    setChapters([]);
    setChaptersText('');
    setTweetSnippet('');
    setDescriptionText('');
    setLoading(true);

    try {
      const body =
        inputTab === 'url'
          ? { url }
          : { manualTranscript };

      const res = await fetch('/api/chapters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        return;
      }

      setChapters(data.chapters);
      setChaptersText(data.chaptersText);
      setTweetSnippet(data.tweetSnippet);
      setDescriptionText(data.description);
      setOutputTab('chapters');
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('chapterai_access');
    router.push('/');
  }

  if (checkingAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400">Checking access…</div>
      </div>
    );
  }

  if (!accessGranted) return null;

  const canSubmit =
    !loading &&
    (inputTab === 'url' ? url.trim().length > 10 : manualTranscript.trim().length > 100);

  return (
    <div className="min-h-screen">
      {/* ── Nav ── */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎬</span>
          <span className="font-bold gradient-text text-lg">ChapterAI</span>
          <span className="ml-2 px-2 py-0.5 bg-violet-900/50 border border-violet-700/50 text-violet-300 text-xs rounded-full font-medium">
            Pro
          </span>
        </div>
        <div className="flex items-center gap-4">
          {email && <span className="text-slate-500 text-sm hidden sm:block">{email}</span>}
          <button
            onClick={handleLogout}
            className="text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            Sign out
          </button>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Generate chapters</h1>
          <p className="text-slate-400 text-sm">
            Paste a YouTube URL or drop in a transcript — get chapters in seconds.
          </p>
        </div>

        {/* ── Input card ── */}
        <div className="card-glow bg-slate-900/60 rounded-2xl p-6 border border-slate-700/40 mb-6">
          {/* Tab switcher */}
          <div className="flex gap-1 mb-5 bg-slate-800/60 rounded-lg p-1 w-fit">
            <button
              onClick={() => setInputTab('url')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                inputTab === 'url'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              YouTube URL
            </button>
            <button
              onClick={() => setInputTab('manual')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                inputTab === 'manual'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Paste transcript
            </button>
          </div>

          {inputTab === 'url' ? (
            <div>
              <label className="block text-sm text-slate-400 mb-2">YouTube video URL</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && canSubmit && generate()}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full bg-slate-800 border border-slate-600 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors font-mono"
              />
              <p className="mt-2 text-xs text-slate-500">
                Works with youtube.com, youtu.be, Shorts, and livestream replays.
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Paste transcript text
                <span className="ml-2 text-slate-600 font-normal">(min. 100 characters)</span>
              </label>
              <textarea
                value={manualTranscript}
                onChange={(e) => setManualTranscript(e.target.value)}
                rows={10}
                placeholder="Paste your video transcript here. It can be plain text or timestamped (e.g. from YouTube Studio › Subtitles)."
                className="w-full bg-slate-800 border border-slate-600 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors"
              />
              <p className="mt-1 text-xs text-slate-500">
                {manualTranscript.length} characters
                {manualTranscript.length > 0 && manualTranscript.length < 100 && (
                  <span className="text-yellow-500 ml-2">— needs at least 100</span>
                )}
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 flex items-start gap-3 bg-red-900/30 border border-red-700/40 rounded-xl px-4 py-3">
              <span className="text-red-400 mt-0.5">⚠</span>
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <button
            onClick={generate}
            disabled={!canSubmit}
            className="mt-5 w-full py-3.5 text-base font-bold bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-all hover:scale-[1.01] shadow-lg shadow-violet-900/30"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating chapters…
              </span>
            ) : (
              '✨ Generate chapters'
            )}
          </button>
        </div>

        {/* ── Loading skeleton ── */}
        {loading && (
          <div className="card-glow bg-slate-900/60 rounded-2xl p-6 border border-slate-700/40 mb-6">
            <div className="space-y-3">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <div className="shimmer h-4 w-14 rounded" />
                  <div
                    className="shimmer h-4 rounded flex-1"
                    style={{ maxWidth: `${60 + Math.random() * 30}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Results ── */}
        {chapters.length > 0 && !loading && (
          <div className="card-glow bg-slate-900/60 rounded-2xl border border-slate-700/40 overflow-hidden">
            {/* Output tabs */}
            <div className="flex border-b border-slate-700/50 px-2 pt-2 gap-1">
              {(
                [
                  { key: 'chapters', label: '📑 Chapters' },
                  { key: 'tweet', label: '🐦 Tweet' },
                  { key: 'description', label: '📝 Description' },
                ] as { key: OutputTab; label: string }[]
              ).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setOutputTab(key)}
                  className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors -mb-px border-b-2 ${
                    outputTab === key
                      ? 'border-violet-500 text-violet-300 bg-slate-800/40'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {outputTab === 'chapters' && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-slate-400">
                      {chapters.length} chapters generated
                    </span>
                    <CopyButton text={chaptersText} label="Copy all" />
                  </div>
                  <div className="space-y-2 font-mono text-sm">
                    {chapters.map((ch, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-4 py-2.5 px-3 rounded-lg hover:bg-slate-800/60 transition-colors group"
                      >
                        <span className="text-violet-400 w-16 shrink-0 font-semibold">
                          {ch.timestamp}
                        </span>
                        <span className="text-slate-100 flex-1">{ch.title}</span>
                        <button
                          onClick={() =>
                            navigator.clipboard.writeText(`${ch.timestamp} ${ch.title}`)
                          }
                          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-slate-300 transition-all text-xs"
                        >
                          copy
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {outputTab === 'tweet' && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-slate-400">Ready-to-post Twitter thread opener</span>
                    <CopyButton text={tweetSnippet} label="Copy tweet" />
                  </div>
                  <pre className="text-sm text-slate-200 whitespace-pre-wrap bg-slate-800/50 rounded-xl p-4 leading-relaxed">
                    {tweetSnippet}
                  </pre>
                </>
              )}

              {outputTab === 'description' && (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-slate-400">YouTube description block</span>
                    <CopyButton text={descriptionText} label="Copy description" />
                  </div>
                  <pre className="text-sm text-slate-200 whitespace-pre-wrap bg-slate-800/50 rounded-xl p-4 leading-relaxed">
                    {descriptionText}
                  </pre>
                </>
              )}
            </div>

            {/* Bottom bar */}
            <div className="px-6 py-3 border-t border-slate-700/40 bg-slate-900/40 flex items-center justify-between text-xs text-slate-500">
              <span>Generated with GPT-4o-mini · not stored</span>
              <button
                onClick={generate}
                className="text-violet-400 hover:text-violet-300 transition-colors"
              >
                Regenerate ↺
              </button>
            </div>
          </div>
        )}

        {/* ── Empty state ── */}
        {chapters.length === 0 && !loading && !error && (
          <div className="text-center py-16 text-slate-600">
            <div className="text-5xl mb-4">🎬</div>
            <p>Paste a URL above and hit Generate to see chapters here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
