'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      setStatus('error');
      return;
    }

    async function verify() {
      try {
        const res = await fetch(`/api/verify-session?session_id=${sessionId}`);
        const data = await res.json();

        if (data.valid) {
          // Store access in localStorage (MVP approach — no DB needed)
          localStorage.setItem(
            'chapterai_access',
            JSON.stringify({
              email: data.email,
              customerId: data.customerId,
              sessionId,
              grantedAt: Date.now(),
            })
          );
          setEmail(data.email || '');
          setStatus('success');
          // Redirect to the tool after 2.5s
          setTimeout(() => router.push('/generate'), 2500);
        } else {
          setStatus('error');
        }
      } catch {
        setStatus('error');
      }
    }

    verify();
  }, [searchParams, router]);

  if (status === 'verifying') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-6 animate-spin">⚙️</div>
          <h1 className="text-2xl font-bold mb-2">Confirming your payment…</h1>
          <p className="text-slate-400">Hang tight, this takes just a second.</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-6">⚠️</div>
          <h1 className="text-2xl font-bold mb-3">Something went wrong</h1>
          <p className="text-slate-400 mb-6">
            We couldn't verify your payment. If you were charged, please email us at{' '}
            <a href="mailto:hello@chapterai.app" className="text-violet-400 underline">
              hello@chapterai.app
            </a>{' '}
            and we'll sort it out immediately.
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-violet-600 rounded-xl font-semibold hover:bg-violet-500 transition-colors"
          >
            Back to home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        {/* Animated checkmark */}
        <div className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto mb-8">
          <span className="text-4xl">✓</span>
        </div>

        <h1 className="text-3xl font-extrabold mb-3">You're in! 🎉</h1>
        {email && (
          <p className="text-slate-300 mb-2">
            Receipt sent to <span className="text-violet-300 font-medium">{email}</span>
          </p>
        )}
        <p className="text-slate-400 mb-8">
          Welcome to ChapterAI Pro. Redirecting you to the generator now…
        </p>

        <div className="card-glow bg-slate-900/60 rounded-xl p-5 mb-6 text-left border border-slate-700/40">
          <h2 className="font-semibold mb-3">What you get</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            {[
              '✓ Unlimited chapter generation',
              '✓ Social snippet export (Twitter & LinkedIn)',
              '✓ Manual transcript fallback',
              '✓ All caption languages supported',
            ].map((feat) => (
              <li key={feat}>{feat}</li>
            ))}
          </ul>
        </div>

        <a
          href="/generate"
          className="inline-block w-full py-4 text-lg font-bold bg-violet-600 hover:bg-violet-500 rounded-xl transition-colors"
        >
          Open ChapterAI →
        </a>

        <p className="mt-4 text-xs text-slate-500">
          Manage your subscription anytime at{' '}
          <a
            href="https://billing.stripe.com/p/login/test_00g000000"
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-400 hover:underline"
          >
            the billing portal
          </a>
          .
        </p>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-6">⏳</div>
          <p className="text-slate-400">Loading…</p>
        </div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
