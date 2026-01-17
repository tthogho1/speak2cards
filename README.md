# Speak2Cards

音声を文字起こしし、難しい単語を自動抽出してフラッシュカードを作成するアプリケーション。

## 機能

- 🎤 **音声入力**: Web Speech APIを使用したリアルタイム音声認識（日本語・英語対応）
- 📝 **文字起こし**: 認識結果の表示と編集機能
- 🔍 **単語抽出**: 難易度スコアに基づく難単語の自動抽出
- ✅ **単語選択**: チェックボックスによるカード化対象の選択
- 📚 **フラッシュカード**: めくって学習するカード形式
- 📊 **学習管理**: 新規/学習中/習得済のステータス管理

## 技術スタック

- **フロントエンド**: Next.js 15 (App Router), React 19, TypeScript
- **スタイリング**: Tailwind CSS 4, shadcn/ui
- **データベース**: Prisma ORM + SQLite
- **音声認識**: Web Speech API

## セットアップ

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. データベースのセットアップ

```bash
npx prisma generate
npx prisma db push
```

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

## 使い方

1. **録音**: マイクボタンをクリックして話し始める
2. **文字起こし確認**: 認識結果を確認・必要に応じて編集
3. **単語選択**: 抽出された難単語からカード化したいものを選択
4. **学習**: 作成されたフラッシュカードで学習

## ディレクトリ構造

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── flashcards/    # フラッシュカード API
│   │   └── recordings/    # 録音・単語抽出 API
│   ├── layout.tsx         # ルートレイアウト
│   ├── page.tsx           # メインページ
│   └── globals.css        # グローバルスタイル
├── components/            # Reactコンポーネント
│   ├── ui/               # shadcn/ui コンポーネント
│   ├── recording/        # 録音関連
│   ├── words/            # 単語選択関連
│   └── flashcard/        # フラッシュカード関連
├── lib/                   # ユーティリティ
│   ├── db.ts             # Prisma クライアント
│   ├── utils.ts          # 共通ユーティリティ
│   └── word-extractor.ts # 単語抽出ロジック
└── prisma/               # Prismaスキーマ
    └── schema.prisma     # データモデル定義
```

## API エンドポイント

### 録音

- `GET /api/recordings` - 録音一覧取得
- `POST /api/recordings` - 新規録音作成（単語抽出含む）
- `GET /api/recordings/:id` - 特定の録音取得
- `DELETE /api/recordings/:id` - 録音削除

### フラッシュカード

- `GET /api/flashcards` - カード一覧取得
- `POST /api/flashcards` - カード作成
- `PATCH /api/flashcards/:id` - カード更新（ステータス等）
- `DELETE /api/flashcards/:id` - カード削除

## 今後の拡張予定

- [ ] ユーザー認証（NextAuth.js）
- [ ] 辞書API連携による意味・例文の自動取得
- [ ] SRS（間隔反復システム）による復習スケジューリング
- [ ] 音声ファイルの保存・再生機能
- [ ] PWA対応（オフライン学習）
- [ ] 既知単語リストによる除外機能

## ライセンス

MIT
