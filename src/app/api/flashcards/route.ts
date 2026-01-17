import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// デモ用のユーザーID
const DEMO_USER_ID = 'demo-user-001';

// フラッシュカード一覧を取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = { userId: DEMO_USER_ID };

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where.OR = [{ word: { contains: search } }, { meaning: { contains: search } }];
    }

    const flashcards = await prisma.flashcard.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(flashcards);
  } catch (error) {
    console.error('Failed to fetch flashcards:', error);
    return NextResponse.json({ error: 'Failed to fetch flashcards' }, { status: 500 });
  }
}

// 選択された単語からフラッシュカードを作成
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { recordingId, wordIds } = body;

    if (!recordingId || !wordIds || !Array.isArray(wordIds)) {
      return NextResponse.json({ error: 'recordingId and wordIds are required' }, { status: 400 });
    }

    // 選択された単語を取得
    const words = await prisma.extractedWord.findMany({
      where: {
        id: { in: wordIds },
        recordingId,
      },
    });

    // フラッシュカードを作成
    const flashcards = await Promise.all(
      words.map(word =>
        prisma.flashcard.create({
          data: {
            userId: DEMO_USER_ID,
            word: word.word,
            reading: word.reading,
            meaning: `Definition of "${word.word}"`, // プレースホルダー
            example: `Example sentence with "${word.word}".`, // プレースホルダー
            partOfSpeech: word.partOfSpeech,
            language: 'en',
            status: 'new',
          },
        })
      )
    );

    return NextResponse.json(flashcards, { status: 201 });
  } catch (error) {
    console.error('Failed to create flashcards:', error);
    return NextResponse.json({ error: 'Failed to create flashcards' }, { status: 500 });
  }
}
