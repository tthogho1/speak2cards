import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// 抽出された単語の選択状態を更新
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; wordId: string }> }
) {
  try {
    const { wordId } = await params;
    const body = await request.json();
    const { selected } = body;

    const word = await prisma.extractedWord.update({
      where: { id: wordId },
      data: { selected },
    });

    return NextResponse.json(word);
  } catch (error) {
    console.error('Failed to update word selection:', error);
    return NextResponse.json({ error: 'Failed to update word selection' }, { status: 500 });
  }
}
