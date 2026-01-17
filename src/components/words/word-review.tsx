'use client';

import { useState, useMemo } from 'react';
import { Check, CheckSquare, Square, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface ExtractedWord {
  id: string;
  word: string;
  reading?: string | null;
  partOfSpeech?: string | null;
  difficultyScore: number;
  frequency: number;
  selected: boolean;
}

interface WordReviewProps {
  words: ExtractedWord[];
  onWordsSelected: (wordIds: string[]) => void;
  onBack: () => void;
  isCreating?: boolean;
}

export function WordReview({ words, onWordsSelected, onBack, isCreating }: WordReviewProps) {
  const [selectedWords, setSelectedWords] = useState<Set<string>>(() => {
    // 初期状態：難易度スコア0.4以上の単語を自動選択
    return new Set(words.filter(w => w.difficultyScore >= 0.4).map(w => w.id));
  });

  // 選択状態の切り替え
  const toggleWord = (wordId: string) => {
    setSelectedWords(prev => {
      const next = new Set(prev);
      if (next.has(wordId)) {
        next.delete(wordId);
      } else {
        next.add(wordId);
      }
      return next;
    });
  };

  // 全選択
  const selectAll = () => {
    setSelectedWords(new Set(words.map(w => w.id)));
  };

  // 全解除
  const deselectAll = () => {
    setSelectedWords(new Set());
  };

  // 品詞の日本語表示
  const partOfSpeechLabel = (pos: string | null | undefined) => {
    if (!pos) return '';
    const labels: Record<string, string> = {
      noun: '名詞',
      verb: '動詞',
      adjective: '形容詞',
      adverb: '副詞',
      unknown: '',
    };
    return labels[pos] || pos;
  };

  // 難易度バッジの色
  const difficultyColor = (score: number) => {
    if (score >= 0.7) return 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300';
    if (score >= 0.5)
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300';
    if (score >= 0.3)
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300';
    return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
  };

  // 統計情報
  const stats = useMemo(
    () => ({
      total: words.length,
      selected: selectedWords.size,
    }),
    [words.length, selectedWords.size]
  );

  const handleCreateCards = () => {
    onWordsSelected(Array.from(selectedWords));
  };

  if (words.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="py-10 text-center">
          <p className="text-muted-foreground">難しい単語が見つかりませんでした。</p>
          <Button variant="outline" onClick={onBack} className="mt-4">
            戻る
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Check className="h-5 w-5" />
          単語の選択
        </CardTitle>
        <CardDescription>フラッシュカードにする単語を選択してください</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 一括操作ボタン */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {stats.selected} / {stats.total} 選択中
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={selectAll}>
              <CheckSquare className="h-4 w-4 mr-1" />
              全選択
            </Button>
            <Button variant="outline" size="sm" onClick={deselectAll}>
              <Square className="h-4 w-4 mr-1" />
              全解除
            </Button>
          </div>
        </div>

        {/* 単語リスト */}
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {words.map(word => (
            <div
              key={word.id}
              className={`
                flex items-center gap-3 p-3 rounded-lg border cursor-pointer
                transition-colors hover:bg-accent
                ${selectedWords.has(word.id) ? 'border-primary bg-primary/5' : 'border-border'}
              `}
              onClick={() => toggleWord(word.id)}
            >
              <Checkbox
                checked={selectedWords.has(word.id)}
                onCheckedChange={() => toggleWord(word.id)}
                onClick={e => e.stopPropagation()}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium truncate">{word.word}</span>
                  {word.reading && (
                    <span className="text-sm text-muted-foreground">({word.reading})</span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-1">
                  {word.partOfSpeech && word.partOfSpeech !== 'unknown' && (
                    <span className="text-xs px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                      {partOfSpeechLabel(word.partOfSpeech)}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">出現: {word.frequency}回</span>
                </div>
              </div>

              <div className={`text-xs px-2 py-1 rounded ${difficultyColor(word.difficultyScore)}`}>
                難易度 {Math.round(word.difficultyScore * 100)}%
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          戻る
        </Button>
        <Button onClick={handleCreateCards} disabled={selectedWords.size === 0 || isCreating}>
          {isCreating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              作成中...
            </>
          ) : (
            `${selectedWords.size}件のカードを作成`
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
