'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Check, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Flashcard {
  id: string;
  word: string;
  reading?: string | null;
  meaning: string;
  example?: string | null;
  partOfSpeech?: string | null;
  status: string;
}

interface FlashcardStudyProps {
  cards: Flashcard[];
  onUpdateStatus: (cardId: string, status: 'learning' | 'mastered') => void;
  onBack: () => void;
}

export function FlashcardStudy({ cards, onUpdateStatus, onBack }: FlashcardStudyProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completedCards, setCompletedCards] = useState<Set<string>>(new Set());

  const currentCard = cards[currentIndex];

  // カードをめくる
  const flipCard = () => {
    setIsFlipped(!isFlipped);
  };

  // 次のカードへ
  const nextCard = () => {
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  // 前のカードへ
  const prevCard = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // ステータス更新
  const handleStatusUpdate = (status: 'learning' | 'mastered') => {
    if (currentCard) {
      onUpdateStatus(currentCard.id, status);
      setCompletedCards(prev => new Set(prev).add(currentCard.id));

      // 自動的に次のカードへ
      setTimeout(() => {
        nextCard();
      }, 300);
    }
  };

  // 学習をリセット
  const resetStudy = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setCompletedCards(new Set());
  };

  if (cards.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="py-10 text-center">
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">学習するフラッシュカードがありません</p>
          <Button onClick={onBack}>カードを作成する</Button>
        </CardContent>
      </Card>
    );
  }

  const isCompleted = completedCards.has(currentCard?.id || '');

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            フラッシュカード学習
          </span>
          <span className="text-sm font-normal text-muted-foreground">
            {currentIndex + 1} / {cards.length}
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* プログレスバー */}
        <div className="w-full bg-secondary rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
          />
        </div>

        {/* フラッシュカード */}
        <div className="relative h-64 cursor-pointer perspective-1000" onClick={flipCard}>
          <div
            className={cn(
              'absolute inset-0 transition-transform duration-500 preserve-3d',
              isFlipped && 'rotate-y-180'
            )}
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* 表面（単語） */}
            <div
              className={cn(
                'absolute inset-0 rounded-xl border-2 p-6 flex flex-col items-center justify-center',
                'bg-gradient-to-br from-primary/5 to-primary/10',
                'backface-hidden',
                isCompleted && 'border-green-500'
              )}
              style={{ backfaceVisibility: 'hidden' }}
            >
              <span className="text-3xl font-bold text-center">{currentCard?.word}</span>
              {currentCard?.reading && (
                <span className="text-lg text-muted-foreground mt-2">{currentCard.reading}</span>
              )}
              {currentCard?.partOfSpeech && currentCard.partOfSpeech !== 'unknown' && (
                <span className="text-sm px-3 py-1 rounded-full bg-secondary text-secondary-foreground mt-4">
                  {currentCard.partOfSpeech}
                </span>
              )}
              <p className="text-sm text-muted-foreground mt-6">タップしてめくる</p>
            </div>

            {/* 裏面（意味） */}
            <div
              className={cn(
                'absolute inset-0 rounded-xl border-2 p-6 flex flex-col items-center justify-center',
                'bg-gradient-to-br from-secondary/50 to-secondary',
                'rotate-y-180 backface-hidden',
                isCompleted && 'border-green-500'
              )}
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <span className="text-xl font-medium text-center mb-4">{currentCard?.meaning}</span>
              {currentCard?.example && (
                <p className="text-sm text-muted-foreground text-center italic">
                  &ldquo;{currentCard.example}&rdquo;
                </p>
              )}
              <p className="text-sm text-muted-foreground mt-6">タップして戻る</p>
            </div>
          </div>
        </div>

        {/* ナビゲーションボタン */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={prevCard} disabled={currentIndex === 0}>
            <ChevronLeft className="h-4 w-4 mr-1" />
            前へ
          </Button>

          <Button variant="outline" onClick={resetStudy} size="icon">
            <RotateCcw className="h-4 w-4" />
          </Button>

          <Button variant="outline" onClick={nextCard} disabled={currentIndex === cards.length - 1}>
            次へ
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>

        {/* ステータス更新ボタン */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1 border-orange-500 text-orange-600 hover:bg-orange-50"
            onClick={() => handleStatusUpdate('learning')}
          >
            要復習
          </Button>
          <Button
            className="flex-1 bg-green-600 hover:bg-green-700"
            onClick={() => handleStatusUpdate('mastered')}
          >
            <Check className="h-4 w-4 mr-1" />
            覚えた
          </Button>
        </div>

        {/* 戻るボタン */}
        <Button variant="ghost" onClick={onBack} className="w-full">
          学習を終了
        </Button>
      </CardContent>
    </Card>
  );
}
