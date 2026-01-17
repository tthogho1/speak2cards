import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// 特定のフラッシュカードを取得
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const flashcard = await prisma.flashcard.findUnique({
      where: { id },
    });

    if (!flashcard) {
      return NextResponse.json({ error: 'Flashcard not found' }, { status: 404 });
    }

    return NextResponse.json(flashcard);
  } catch (error) {
    console.error('Failed to fetch flashcard:', error);
    return NextResponse.json({ error: 'Failed to fetch flashcard' }, { status: 500 });
  }
}

// フラッシュカードを更新（学習状態など）
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { status, meaning, example } = body;

    const updateData: Record<string, unknown> = {};

    if (status) {
      updateData.status = status;
      updateData.lastReviewAt = new Date();
      updateData.reviewCount = { increment: 1 };

      // 次回復習日の計算（簡易SRS）
      const now = new Date();
      if (status === 'mastered') {
        // 習得済み: 7日後
        updateData.nextReviewAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      } else if (status === 'learning') {
        // 学習中: 1日後
        updateData.nextReviewAt = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);
      }
    }

    if (meaning) updateData.meaning = meaning;
    if (example) updateData.example = example;

    const flashcard = await prisma.flashcard.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(flashcard);
  } catch (error) {
    console.error('Failed to update flashcard:', error);
    return NextResponse.json({ error: 'Failed to update flashcard' }, { status: 500 });
  }
}

// フラッシュカードを削除
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.flashcard.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete flashcard:', error);
    return NextResponse.json({ error: 'Failed to delete flashcard' }, { status: 500 });
  }
}
