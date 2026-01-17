import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { extractDifficultWords } from '@/lib/word-extractor';

// デモ用のユーザーID（本番ではNextAuthで取得）
const DEMO_USER_ID = 'demo-user-001';

// デモユーザーを作成（存在しない場合）
async function ensureDemoUser() {
  const user = await prisma.user.findUnique({
    where: { id: DEMO_USER_ID },
  });

  if (!user) {
    await prisma.user.create({
      data: {
        id: DEMO_USER_ID,
        email: 'demo@speak2cards.app',
        name: 'Demo User',
      },
    });
  }

  return DEMO_USER_ID;
}

// 録音一覧を取得
export async function GET() {
  try {
    const userId = await ensureDemoUser();

    const recordings = await prisma.recording.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        extractedWords: true,
      },
    });

    return NextResponse.json(recordings);
  } catch (error) {
    console.error('Failed to fetch recordings:', error);
    return NextResponse.json({ error: 'Failed to fetch recordings' }, { status: 500 });
  }
}

// 新しい録音を作成（文字起こしテキストから単語を抽出）
export async function POST(request: NextRequest) {
  try {
    const userId = await ensureDemoUser();
    const body = await request.json();

    const { transcript, language = 'en', duration } = body;

    if (!transcript || typeof transcript !== 'string') {
      return NextResponse.json({ error: 'Transcript is required' }, { status: 400 });
    }

    // 難しい単語を抽出
    const extractedWords = extractDifficultWords(transcript, language);

    // 録音と抽出した単語をDBに保存
    const recording = await prisma.recording.create({
      data: {
        userId,
        transcript,
        language,
        duration,
        extractedWords: {
          create: extractedWords.map(word => ({
            word: word.word,
            reading: word.reading,
            partOfSpeech: word.partOfSpeech,
            difficultyScore: word.difficultyScore,
            frequency: word.frequency,
            selected: false,
          })),
        },
      },
      include: {
        extractedWords: true,
      },
    });

    return NextResponse.json(recording, { status: 201 });
  } catch (error) {
    console.error('Failed to create recording:', error);
    return NextResponse.json({ error: 'Failed to create recording' }, { status: 500 });
  }
}
