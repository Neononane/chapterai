/** Extract the 11-char video ID from any YouTube URL format */
export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&\n?#]{11})/,
    /(?:youtu\.be\/)([^&\n?#]{11})/,
    /(?:youtube\.com\/embed\/)([^&\n?#]{11})/,
    /(?:youtube\.com\/shorts\/)([^&\n?#]{11})/,
    /(?:youtube\.com\/live\/)([^&\n?#]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

/** Convert seconds → M:SS or H:MM:SS */
export function formatTimestamp(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Fetch and format transcript from YouTube video */
export async function fetchTranscript(videoId: string): Promise<string> {
  // Dynamic import to avoid ESM/CJS conflict with youtube-transcript package
  const { YoutubeTranscript } = await import('youtube-transcript');
  const items = await YoutubeTranscript.fetchTranscript(videoId, {
    lang: 'en',
  });

  if (!items || items.length === 0) {
    throw new Error('No transcript available for this video');
  }

  // Format: [0:42] some text here
  const formatted = items
    .map((item) => `[${formatTimestamp(item.offset / 1000)}] ${item.text.trim()}`)
    .join('\n');

  // Truncate to ~60k chars to stay within GPT-4o-mini context
  return formatted.length > 60000 ? formatted.slice(0, 60000) + '\n[transcript truncated]' : formatted;
}
