'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, Square, Pause, Play, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface VoiceRecorderProps {
  onTranscriptComplete: (transcript: string, language: string) => void;
  isProcessing?: boolean;
}

type RecordingState = 'idle' | 'recording' | 'paused';

export function VoiceRecorder({ onTranscriptComplete, isProcessing }: VoiceRecorderProps) {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [transcript, setTranscript] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [duration, setDuration] = useState(0);
  const [isSupported, setIsSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Web Speech API のサポートチェック
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setIsSupported(false);
        setError(
          'お使いのブラウザは音声認識に対応していません。Chrome または Edge をお試しください。'
        );
      }
    }
  }, []);

  // タイマー管理
  useEffect(() => {
    if (recordingState === 'recording') {
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [recordingState]);

  // 音声認識を開始
  const startRecording = useCallback(() => {
    if (!isSupported) return;

    setError(null);
    setTranscript('');
    setDuration(0);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;

    recognition.onstart = () => {
      setRecordingState('recording');
    };

    recognition.onresult = event => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(prev => {
        const newTranscript = prev + finalTranscript;
        return newTranscript;
      });
    };

    recognition.onerror = event => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setError('マイクへのアクセスが許可されていません。ブラウザの設定を確認してください。');
      } else if (event.error === 'no-speech') {
        // 無音の場合は自動再開
        if (recordingState === 'recording') {
          recognition.start();
        }
      } else {
        setError(`音声認識エラー: ${event.error}`);
      }
      setRecordingState('idle');
    };

    recognition.onend = () => {
      // 録音中に終了した場合は再開
      if (recordingState === 'recording' && recognitionRef.current) {
        try {
          recognition.start();
        } catch {
          // Already started
        }
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isSupported, language, recordingState]);

  // 音声認識を停止
  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setRecordingState('idle');
  }, []);

  // 一時停止
  const pauseRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setRecordingState('paused');
  }, []);

  // 再開
  const resumeRecording = useCallback(() => {
    if (!isSupported) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;

    recognition.onstart = () => {
      setRecordingState('recording');
    };

    recognition.onresult = event => {
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        }
      }

      setTranscript(prev => prev + finalTranscript);
    };

    recognition.onerror = event => {
      console.error('Speech recognition error:', event.error);
      setRecordingState('idle');
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isSupported, language]);

  // 完了して次のステップへ
  const handleComplete = useCallback(() => {
    stopRecording();
    if (transcript.trim()) {
      // 言語コードを短縮形に変換 (en-US -> en, ja-JP -> ja)
      const shortLang = language.split('-')[0];
      onTranscriptComplete(transcript.trim(), shortLang);
    }
  }, [transcript, language, stopRecording, onTranscriptComplete]);

  // 時間のフォーマット
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-5 w-5" />
          音声入力
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 言語選択 */}
        <div className="space-y-2">
          <Label>認識言語</Label>
          <Select value={language} onValueChange={setLanguage} disabled={recordingState !== 'idle'}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en-US">English (US)</SelectItem>
              <SelectItem value="en-GB">English (UK)</SelectItem>
              <SelectItem value="ja-JP">日本語</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* エラーメッセージ */}
        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
            {error}
          </div>
        )}

        {/* 録音コントロール */}
        <div className="flex items-center justify-center gap-4 py-6">
          {recordingState === 'idle' ? (
            <Button
              size="lg"
              onClick={startRecording}
              disabled={!isSupported || isProcessing}
              className="h-16 w-16 rounded-full"
            >
              <Mic className="h-6 w-6" />
            </Button>
          ) : recordingState === 'recording' ? (
            <>
              <Button
                size="lg"
                variant="outline"
                onClick={pauseRecording}
                className="h-12 w-12 rounded-full"
              >
                <Pause className="h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="destructive"
                onClick={stopRecording}
                className="h-16 w-16 rounded-full"
              >
                <Square className="h-6 w-6" />
              </Button>
            </>
          ) : (
            <>
              <Button
                size="lg"
                variant="outline"
                onClick={resumeRecording}
                className="h-12 w-12 rounded-full"
              >
                <Play className="h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="destructive"
                onClick={stopRecording}
                className="h-16 w-16 rounded-full"
              >
                <Square className="h-6 w-6" />
              </Button>
            </>
          )}
        </div>

        {/* 録音状態表示 */}
        <div className="text-center">
          {recordingState === 'recording' && (
            <div className="flex items-center justify-center gap-2 text-red-500">
              <span className="animate-pulse">●</span>
              <span>録音中</span>
              <span className="font-mono">{formatDuration(duration)}</span>
            </div>
          )}
          {recordingState === 'paused' && (
            <div className="flex items-center justify-center gap-2 text-yellow-500">
              <span>一時停止</span>
              <span className="font-mono">{formatDuration(duration)}</span>
            </div>
          )}
        </div>

        {/* 文字起こし結果 */}
        <div className="space-y-2">
          <Label>文字起こし結果（編集可能）</Label>
          <Textarea
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            placeholder="録音を開始すると、ここに文字起こし結果が表示されます..."
            className="min-h-[150px]"
          />
        </div>

        {/* 完了ボタン */}
        <Button
          onClick={handleComplete}
          disabled={!transcript.trim() || isProcessing}
          className="w-full"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              処理中...
            </>
          ) : (
            '単語を抽出する'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// Web Speech API の型定義
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}
