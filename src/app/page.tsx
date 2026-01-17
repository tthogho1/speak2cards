'use client';

import { useState, useEffect, useCallback } from 'react';
import { Mic, BookOpen, Layers, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { VoiceRecorder } from '@/components/recording/voice-recorder';
import { WordReview } from '@/components/words/word-review';
import { FlashcardStudy } from '@/components/flashcard/flashcard-study';
import { FlashcardList } from '@/components/flashcard/flashcard-list';

type AppStep = 'record' | 'review' | 'cards' | 'study';

interface ExtractedWord {
  id: string;
  word: string;
  reading?: string | null;
  partOfSpeech?: string | null;
  difficultyScore: number;
  frequency: number;
  selected: boolean;
}

interface Recording {
  id: string;
  transcript: string;
  language: string;
  extractedWords: ExtractedWord[];
}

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

export default function Home() {
  const [step, setStep] = useState<AppStep>('record');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [currentRecording, setCurrentRecording] = useState<Recording | null>(null);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [studyCards, setStudyCards] = useState<Flashcard[]>([]);

  // フラッシュカードを取得
  const fetchFlashcards = useCallback(async () => {
    try {
      const res = await fetch('/api/flashcards');
      if (res.ok) {
        const data = await res.json();
        setFlashcards(data);
      }
    } catch (error) {
      console.error('Failed to fetch flashcards:', error);
    }
  }, []);

  // 初回読み込み
  useEffect(() => {
    fetchFlashcards();
  }, [fetchFlashcards]);

  // 音声認識完了時の処理
  const handleTranscriptComplete = async (transcript: string, language: string) => {
    setIsProcessing(true);

    try {
      const res = await fetch('/api/recordings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, language }),
      });

      if (res.ok) {
        const recording = await res.json();
        setCurrentRecording(recording);
        setStep('review');
      } else {
        console.error('Failed to create recording');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // 単語選択完了時の処理
  const handleWordsSelected = async (wordIds: string[]) => {
    if (!currentRecording || wordIds.length === 0) return;

    setIsCreating(true);

    try {
      const res = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recordingId: currentRecording.id,
          wordIds,
        }),
      });

      if (res.ok) {
        await fetchFlashcards();
        setCurrentRecording(null);
        setStep('cards');
      } else {
        console.error('Failed to create flashcards');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsCreating(false);
    }
  };

  // カードステータス更新
  const handleUpdateStatus = async (cardId: string, status: 'learning' | 'mastered') => {
    try {
      const res = await fetch(`/api/flashcards/${cardId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        // ローカルの状態を更新
        setFlashcards(prev =>
          prev.map(card =>
            card.id === cardId ? { ...card, status, reviewCount: card.reviewCount + 1 } : card
          )
        );
        setStudyCards(prev =>
          prev.map(card =>
            card.id === cardId ? { ...card, status, reviewCount: card.reviewCount + 1 } : card
          )
        );
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // カード削除
  const handleDeleteCard = async (cardId: string) => {
    if (!confirm('このカードを削除しますか？')) return;

    try {
      const res = await fetch(`/api/flashcards/${cardId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setFlashcards(prev => prev.filter(card => card.id !== cardId));
      }
    } catch (error) {
      console.error('Error deleting card:', error);
    }
  };

  // 学習開始
  const handleStartStudy = (cards: Flashcard[]) => {
    setStudyCards(cards);
    setStep('study');
  };

  return (
    <main className="container max-w-2xl mx-auto px-4 py-8">
      {/* ヘッダー */}
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">Speak2Cards</h1>
        <p className="text-muted-foreground">話して覚える、新しい単語学習</p>
      </header>

      {/* ステップインジケーター */}
      {(step === 'record' || step === 'review') && (
        <div className="flex items-center justify-center gap-2 mb-6">
          <div
            className={`flex items-center gap-1 ${step === 'record' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <Mic className="h-4 w-4" />
            <span className="text-sm">録音</span>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <div
            className={`flex items-center gap-1 ${step === 'review' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <Layers className="h-4 w-4" />
            <span className="text-sm">選択</span>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <div className="flex items-center gap-1 text-muted-foreground">
            <BookOpen className="h-4 w-4" />
            <span className="text-sm">学習</span>
          </div>
        </div>
      )}

      {/* メインコンテンツ */}
      {step === 'record' && (
        <>
          <VoiceRecorder
            onTranscriptComplete={handleTranscriptComplete}
            isProcessing={isProcessing}
          />

          {/* カード一覧への切り替え */}
          {flashcards.length > 0 && (
            <div className="mt-6 text-center">
              <Button variant="outline" onClick={() => setStep('cards')}>
                <BookOpen className="h-4 w-4 mr-2" />
                カード一覧を見る ({flashcards.length}枚)
              </Button>
            </div>
          )}
        </>
      )}

      {step === 'review' && currentRecording && (
        <WordReview
          words={currentRecording.extractedWords}
          onWordsSelected={handleWordsSelected}
          onBack={() => {
            setCurrentRecording(null);
            setStep('record');
          }}
          isCreating={isCreating}
        />
      )}

      {step === 'cards' && (
        <>
          <FlashcardList
            cards={flashcards}
            onStudy={handleStartStudy}
            onDelete={handleDeleteCard}
          />

          <div className="mt-6 text-center">
            <Button variant="outline" onClick={() => setStep('record')}>
              <Mic className="h-4 w-4 mr-2" />
              新しい録音を開始
            </Button>
          </div>
        </>
      )}

      {step === 'study' && (
        <FlashcardStudy
          cards={studyCards}
          onUpdateStatus={handleUpdateStatus}
          onBack={() => setStep('cards')}
        />
      )}
    </main>
  );
}
