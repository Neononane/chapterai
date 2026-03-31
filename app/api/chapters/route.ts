import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { extractVideoId, fetchTranscript } from '@/lib/youtube';

const SYSTEM_PROMPT = `You are a YouTube chapter generator. Given a timestamped video transcript, identify distinct topic segments and produce clean chapter titles.

Return ONLY a valid JSON array — no markdown, no commentary:
[
  {"timestamp": "0:00", "title": "Introduction"},
  {"timestamp": "2:15", "title": "Topic Name Here"}
]

Rules:
- First chapter MUST always start at 0:00
- Chapter titles: max 60 chars, specific and descriptive (avoid vague words like "Part 1")
- Aim for 5–12 chapters for a typical video; scale with length
- Each chapter marks a genuine topic or section shift
- Timestamps must exactly match the M:SS or H:MM:SS format seen in the transcript
- Return ONLY the JSON array`;

export interface Chapter {
  timestamp: string;
  title: string;
}

export async function POST(req: NextRequest) {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  try {
    const body = await req.json();
    const { url, manualTranscript } = body as {
      url?: string;
      manualTranscript?: string;
    };

    let transcript: string;

    // --- Transcript source ---
    if (manualTranscript && manualTranscript.trim().length > 100) {
      transcript = manualTranscript.trim();
    } else if (url) {
      const videoId = extractVideoId(url);
      if (!videoId) {
        return NextResponse.json(
          { error: 'Invalid YouTube URL. Please paste a full youtube.com or youtu.be link.' },
          { status: 400 }
        );
      }
      try {
        transcript = await fetchTranscript(videoId);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('No transcript') || msg.includes('Could not get')) {
          return NextResponse.json(
            {
              error:
                'This video has no captions enabled. Try another video with auto-captions, or paste the transcript manually using the tab below.',
            },
            { status: 422 }
          );
        }
        throw err;
      }
    } else {
      return NextResponse.json(
        { error: 'Provide a YouTube URL or paste a transcript.' },
        { status: 400 }
      );
    }

    // --- GPT chapter generation ---
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      max_tokens: 1200,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Generate YouTube chapters for this transcript:\n\n${transcript}`,
        },
      ],
    });

    const raw = completion.choices[0].message.content ?? '[]';

    // Robustly extract JSON array even if model adds surrounding text
    const match = raw.match(/\[[\s\S]*\]/);
    if (!match) {
      console.error('[chapters] Bad GPT response:', raw);
      return NextResponse.json(
        { error: 'AI returned an unexpected format. Please try again.' },
        { status: 500 }
      );
    }

    const chapters: Chapter[] = JSON.parse(match[0]);

    // Ensure 0:00 exists
    if (!chapters.length || chapters[0].timestamp !== '0:00') {
      chapters.unshift({ timestamp: '0:00', title: 'Introduction' });
    }

    // Plain-text format ready to paste into YouTube description
    const chaptersText = chapters
      .map((ch) => `${ch.timestamp} ${ch.title}`)
      .join('\n');

    // Social-snippet extras
    const tweetSnippet = `🎬 This video has chapters!\n\n${chaptersText}\n\n(Generated with ChapterAI)`;
    const description = `Video chapters:\n\n${chaptersText}`;

    return NextResponse.json({ chapters, chaptersText, tweetSnippet, description });
  } catch (error) {
    console.error('[chapters] Error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again in a moment.' },
      { status: 500 }
    );
  }
}
