'use client';

import { useState } from 'react';
import { Search, BookOpen, Trash2, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface Flashcard {
  id: string;
  word: string;
  reading?: string | null;
  meaning: string;
  example?: string | null;
  partOfSpeech?: string | null;
  status: string;
  reviewCount: number;
  createdAt: string;
}

interface FlashcardListProps {
  cards: Flashcard[];
  onStudy: (filteredCards: Flashcard[]) => void;
  onDelete: (cardId: string) => void;
}

export function FlashcardList({ cards, onStudy, onDelete }: FlashcardListProps) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  // フィルタリング
  const filteredCards = cards.filter(card => {
    const matchesSearch =
      !search ||
      card.word.toLowerCase().includes(search.toLowerCase()) ||
      card.meaning.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = activeTab === 'all' || card.status === activeTab;

    return matchesSearch && matchesStatus;
  });

  // 統計
  const stats = {
    total: cards.length,
    new: cards.filter(c => c.status === 'new').length,
    learning: cards.filter(c => c.status === 'learning').length,
    mastered: cards.filter(c => c.status === 'mastered').length,
  };

  // ステータスバッジの色
  const statusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300';
      case 'learning':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300';
      case 'mastered':
        return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'new':
        return '新規';
      case 'learning':
        return '学習中';
      case 'mastered':
        return '習得済';
      default:
        return status;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            フラッシュカード一覧
          </span>
          {filteredCards.length > 0 && (
            <Button onClick={() => onStudy(filteredCards)}>学習を開始</Button>
          )}
        </CardTitle>
        <CardDescription>
          合計 {stats.total} 枚 | 新規 {stats.new} | 学習中 {stats.learning} | 習得済{' '}
          {stats.mastered}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 検索 */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="単語または意味で検索..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* フィルタータブ */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full">
            <TabsTrigger value="all" className="flex-1">
              すべて
            </TabsTrigger>
            <TabsTrigger value="new" className="flex-1">
              新規
            </TabsTrigger>
            <TabsTrigger value="learning" className="flex-1">
              学習中
            </TabsTrigger>
            <TabsTrigger value="mastered" className="flex-1">
              習得済
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {filteredCards.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {search ? '検索結果がありません' : 'カードがありません'}
              </div>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {filteredCards.map(card => (
                  <div
                    key={card.id}
                    className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{card.word}</span>
                        {card.reading && (
                          <span className="text-sm text-muted-foreground">({card.reading})</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{card.meaning}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded ${statusColor(card.status)}`}>
                        {statusLabel(card.status)}
                      </span>
                      <span className="text-xs text-muted-foreground">{card.reviewCount}回</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => onDelete(card.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
