/**
 * 難しい単語を抽出するロジック
 *
 * 難易度の判定基準：
 * 1. 単語の長さ（長い単語は難しい傾向）
 * 2. 一般的な単語リストとの照合（頻出単語を除外）
 * 3. 言語固有のルール
 */

// 英語の一般的な単語（除外リスト - 頻出1000語相当）
const COMMON_ENGLISH_WORDS = new Set([
  // 代名詞
  'i',
  'you',
  'he',
  'she',
  'it',
  'we',
  'they',
  'me',
  'him',
  'her',
  'us',
  'them',
  'my',
  'your',
  'his',
  'its',
  'our',
  'their',
  'mine',
  'yours',
  'hers',
  'ours',
  'theirs',
  'this',
  'that',
  'these',
  'those',
  'who',
  'what',
  'which',
  'where',
  'when',
  'why',
  'how',

  // 動詞（基本形）
  'be',
  'am',
  'is',
  'are',
  'was',
  'were',
  'been',
  'being',
  'have',
  'has',
  'had',
  'having',
  'do',
  'does',
  'did',
  'doing',
  'done',
  'will',
  'would',
  'shall',
  'should',
  'can',
  'could',
  'may',
  'might',
  'must',
  'go',
  'goes',
  'went',
  'gone',
  'going',
  'come',
  'comes',
  'came',
  'coming',
  'get',
  'gets',
  'got',
  'getting',
  'make',
  'makes',
  'made',
  'making',
  'take',
  'takes',
  'took',
  'taken',
  'taking',
  'see',
  'sees',
  'saw',
  'seen',
  'seeing',
  'know',
  'knows',
  'knew',
  'known',
  'knowing',
  'think',
  'thinks',
  'thought',
  'thinking',
  'want',
  'wants',
  'wanted',
  'wanting',
  'use',
  'uses',
  'used',
  'using',
  'find',
  'finds',
  'found',
  'finding',
  'give',
  'gives',
  'gave',
  'given',
  'giving',
  'tell',
  'tells',
  'told',
  'telling',
  'say',
  'says',
  'said',
  'saying',
  'work',
  'works',
  'worked',
  'working',
  'call',
  'calls',
  'called',
  'calling',
  'try',
  'tries',
  'tried',
  'trying',
  'ask',
  'asks',
  'asked',
  'asking',
  'need',
  'needs',
  'needed',
  'needing',
  'feel',
  'feels',
  'felt',
  'feeling',
  'become',
  'becomes',
  'became',
  'becoming',
  'leave',
  'leaves',
  'left',
  'leaving',
  'put',
  'puts',
  'putting',
  'mean',
  'means',
  'meant',
  'meaning',
  'keep',
  'keeps',
  'kept',
  'keeping',
  'let',
  'lets',
  'letting',
  'begin',
  'begins',
  'began',
  'begun',
  'beginning',
  'seem',
  'seems',
  'seemed',
  'seeming',
  'help',
  'helps',
  'helped',
  'helping',
  'show',
  'shows',
  'showed',
  'shown',
  'showing',
  'hear',
  'hears',
  'heard',
  'hearing',
  'play',
  'plays',
  'played',
  'playing',
  'run',
  'runs',
  'ran',
  'running',
  'move',
  'moves',
  'moved',
  'moving',
  'live',
  'lives',
  'lived',
  'living',
  'believe',
  'believes',
  'believed',
  'believing',
  'hold',
  'holds',
  'held',
  'holding',
  'bring',
  'brings',
  'brought',
  'bringing',
  'happen',
  'happens',
  'happened',
  'happening',
  'write',
  'writes',
  'wrote',
  'written',
  'writing',
  'provide',
  'provides',
  'provided',
  'providing',
  'sit',
  'sits',
  'sat',
  'sitting',
  'stand',
  'stands',
  'stood',
  'standing',
  'lose',
  'loses',
  'lost',
  'losing',
  'pay',
  'pays',
  'paid',
  'paying',
  'meet',
  'meets',
  'met',
  'meeting',
  'include',
  'includes',
  'included',
  'including',
  'continue',
  'continues',
  'continued',
  'continuing',
  'set',
  'sets',
  'setting',
  'learn',
  'learns',
  'learned',
  'learning',
  'change',
  'changes',
  'changed',
  'changing',
  'lead',
  'leads',
  'led',
  'leading',
  'understand',
  'understands',
  'understood',
  'understanding',
  'watch',
  'watches',
  'watched',
  'watching',
  'follow',
  'follows',
  'followed',
  'following',
  'stop',
  'stops',
  'stopped',
  'stopping',
  'create',
  'creates',
  'created',
  'creating',
  'speak',
  'speaks',
  'spoke',
  'spoken',
  'speaking',
  'read',
  'reads',
  'reading',
  'allow',
  'allows',
  'allowed',
  'allowing',
  'add',
  'adds',
  'added',
  'adding',
  'spend',
  'spends',
  'spent',
  'spending',
  'grow',
  'grows',
  'grew',
  'grown',
  'growing',
  'open',
  'opens',
  'opened',
  'opening',
  'walk',
  'walks',
  'walked',
  'walking',
  'win',
  'wins',
  'won',
  'winning',
  'offer',
  'offers',
  'offered',
  'offering',
  'remember',
  'remembers',
  'remembered',
  'remembering',
  'love',
  'loves',
  'loved',
  'loving',
  'consider',
  'considers',
  'considered',
  'considering',
  'appear',
  'appears',
  'appeared',
  'appearing',
  'buy',
  'buys',
  'bought',
  'buying',
  'wait',
  'waits',
  'waited',
  'waiting',
  'serve',
  'serves',
  'served',
  'serving',
  'die',
  'dies',
  'died',
  'dying',
  'send',
  'sends',
  'sent',
  'sending',
  'expect',
  'expects',
  'expected',
  'expecting',
  'build',
  'builds',
  'built',
  'building',
  'stay',
  'stays',
  'stayed',
  'staying',
  'fall',
  'falls',
  'fell',
  'fallen',
  'falling',
  'cut',
  'cuts',
  'cutting',
  'reach',
  'reaches',
  'reached',
  'reaching',
  'kill',
  'kills',
  'killed',
  'killing',
  'remain',
  'remains',
  'remained',
  'remaining',

  // 名詞（基本）
  'time',
  'year',
  'people',
  'way',
  'day',
  'man',
  'woman',
  'child',
  'children',
  'world',
  'life',
  'hand',
  'part',
  'place',
  'case',
  'week',
  'company',
  'system',
  'program',
  'question',
  'work',
  'government',
  'number',
  'night',
  'point',
  'home',
  'water',
  'room',
  'mother',
  'father',
  'area',
  'money',
  'story',
  'fact',
  'month',
  'lot',
  'right',
  'study',
  'book',
  'eye',
  'job',
  'word',
  'business',
  'issue',
  'side',
  'kind',
  'head',
  'house',
  'service',
  'friend',
  'family',
  'power',
  'hour',
  'game',
  'line',
  'end',
  'member',
  'law',
  'car',
  'city',
  'community',
  'name',
  'president',
  'team',
  'minute',
  'idea',
  'body',
  'information',
  'back',
  'face',
  'others',
  'level',
  'office',
  'door',
  'health',
  'person',
  'art',
  'war',
  'history',
  'party',
  'result',
  'change',
  'morning',
  'reason',
  'research',
  'girl',
  'guy',
  'moment',
  'air',
  'teacher',
  'force',
  'education',

  // 形容詞（基本）
  'good',
  'new',
  'first',
  'last',
  'long',
  'great',
  'little',
  'own',
  'other',
  'old',
  'right',
  'big',
  'high',
  'different',
  'small',
  'large',
  'next',
  'early',
  'young',
  'important',
  'few',
  'public',
  'bad',
  'same',
  'able',
  'human',
  'local',
  'sure',
  'free',
  'better',
  'best',
  'true',
  'whole',
  'real',
  'full',
  'low',
  'open',
  'late',
  'hard',
  'black',
  'white',
  'red',
  'blue',
  'green',
  'short',
  'possible',
  'clear',
  'certain',
  'special',
  'major',
  'economic',
  'strong',
  'personal',
  'hot',
  'cold',
  'easy',
  'happy',
  'nice',
  'beautiful',

  // 副詞（基本）
  'up',
  'so',
  'out',
  'just',
  'now',
  'how',
  'then',
  'more',
  'also',
  'here',
  'well',
  'only',
  'very',
  'even',
  'back',
  'there',
  'down',
  'still',
  'in',
  'as',
  'too',
  'when',
  'never',
  'really',
  'most',
  'again',
  'much',
  'already',
  'always',
  'often',
  'away',
  'enough',
  'both',
  'ever',
  'why',
  'far',
  'today',
  'yet',
  'quite',
  'almost',
  'perhaps',
  'maybe',
  'together',
  'soon',
  'later',

  // 前置詞・接続詞・冠詞
  'the',
  'a',
  'an',
  'and',
  'or',
  'but',
  'if',
  'because',
  'as',
  'until',
  'while',
  'of',
  'at',
  'by',
  'for',
  'with',
  'about',
  'against',
  'between',
  'into',
  'through',
  'during',
  'before',
  'after',
  'above',
  'below',
  'to',
  'from',
  'in',
  'on',
  'off',
  'over',
  'under',
  'again',
  'further',
  'then',
  'once',
  'than',
  'so',
  'such',
  'no',
  'not',
  'only',
  'same',
  'very',

  // 数詞
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'first',
  'second',
  'third',
  'hundred',
  'thousand',
  'million',
]);

// 日本語のひらがな・カタカナ判定
const HIRAGANA_REGEX = /[\u3040-\u309F]/;
const KATAKANA_REGEX = /[\u30A0-\u30FF]/;
const KANJI_REGEX = /[\u4E00-\u9FAF]/;

// 日本語の一般的な助詞・助動詞（除外対象）
const COMMON_JAPANESE_PARTICLES = new Set([
  'は',
  'が',
  'を',
  'に',
  'へ',
  'で',
  'と',
  'も',
  'や',
  'の',
  'から',
  'まで',
  'より',
  'ね',
  'よ',
  'か',
  'な',
  'わ',
  'さ',
  'ぞ',
  'ぜ',
  'け',
  'こそ',
  'だけ',
  'しか',
  'ばかり',
  'など',
  'なんて',
  'くらい',
  'ほど',
  'です',
  'ます',
  'でした',
  'ました',
  'である',
  'だった',
  'でしょう',
  'ている',
  'ていた',
  'てる',
  'てた',
  'ない',
  'なかった',
  'する',
  'した',
  'して',
  'される',
  'された',
  'させる',
  'させた',
  'いる',
  'いた',
  'いて',
  'ある',
  'あった',
  'あって',
  'なる',
  'なった',
  'なって',
  'できる',
  'できた',
  'できて',
  'くる',
  'きた',
  'きて',
  'いく',
  'いった',
  'いって',
  'という',
  'といった',
  'として',
  'について',
  'に対して',
  'によって',
  'これ',
  'それ',
  'あれ',
  'どれ',
  'この',
  'その',
  'あの',
  'どの',
  'ここ',
  'そこ',
  'あそこ',
  'どこ',
  'こちら',
  'そちら',
  'あちら',
  'どちら',
  '私',
  '僕',
  '俺',
  'あなた',
  '彼',
  '彼女',
  '我々',
  '皆',
  'もの',
  'こと',
  'とき',
  'ところ',
  'わけ',
  'はず',
  'つもり',
  'よう',
]);

export interface ExtractedWordResult {
  word: string;
  reading?: string;
  partOfSpeech?: string;
  difficultyScore: number;
  frequency: number;
}

/**
 * テキストを単語に分割（簡易トークナイズ）
 */
function tokenize(text: string, language: string): string[] {
  if (language === 'ja') {
    // 日本語: 形態素解析の代わりに簡易的な分割
    // 実際のプロダクションではMeCabやKuromojiを使用推奨
    const tokens: string[] = [];

    // 漢字、ひらがな、カタカナの連続をトークンとして抽出
    const regex = /([\u4E00-\u9FAF]+|[\u3040-\u309F]+|[\u30A0-\u30FF]+)/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      tokens.push(match[1]);
    }

    return tokens;
  } else {
    // 英語: スペース区切り＆記号除去
    return text
      .toLowerCase()
      .replace(/[^a-z'\s-]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 0);
  }
}

/**
 * 単語の難易度スコアを計算（0-1）
 */
function calculateDifficultyScore(word: string, language: string, frequency: number): number {
  let score = 0;

  if (language === 'ja') {
    // 日本語の難易度計算

    // 漢字が含まれると難易度上昇
    const kanjiCount = (word.match(KANJI_REGEX) || []).length;
    if (kanjiCount > 0) {
      score += 0.2 + kanjiCount * 0.1;
    }

    // 長さによる難易度
    if (word.length >= 4) score += 0.2;
    if (word.length >= 6) score += 0.2;

    // 一般的な助詞・助動詞は除外
    if (COMMON_JAPANESE_PARTICLES.has(word)) {
      return 0;
    }
  } else {
    // 英語の難易度計算

    // 一般的な単語は除外
    if (COMMON_ENGLISH_WORDS.has(word.toLowerCase())) {
      return 0;
    }

    // 長さによる難易度
    if (word.length >= 6) score += 0.2;
    if (word.length >= 8) score += 0.2;
    if (word.length >= 10) score += 0.2;

    // 複雑な音節構造（連続子音など）
    if (/[bcdfghjklmnpqrstvwxyz]{3,}/i.test(word)) {
      score += 0.15;
    }

    // 接頭辞・接尾辞の判定（学術的・専門的な単語の傾向）
    const complexPrefixes = ['anti', 'counter', 'inter', 'multi', 'trans', 'under', 'over'];
    const complexSuffixes = [
      'tion',
      'sion',
      'ment',
      'ness',
      'ity',
      'ous',
      'ive',
      'ful',
      'less',
      'able',
      'ible',
    ];

    for (const prefix of complexPrefixes) {
      if (word.toLowerCase().startsWith(prefix)) {
        score += 0.1;
        break;
      }
    }

    for (const suffix of complexSuffixes) {
      if (word.toLowerCase().endsWith(suffix)) {
        score += 0.1;
        break;
      }
    }
  }

  // 出現頻度が低いほど難易度上昇（逆数）
  if (frequency === 1) score += 0.1;

  // スコアを0-1の範囲に正規化
  return Math.min(1, Math.max(0, score));
}

/**
 * テキストから難しい単語を抽出
 */
export function extractDifficultWords(
  text: string,
  language: string = 'en',
  threshold: number = 0.3
): ExtractedWordResult[] {
  // トークナイズ
  const tokens = tokenize(text, language);

  // 出現頻度をカウント
  const frequencyMap = new Map<string, number>();
  for (const token of tokens) {
    const normalized = token.toLowerCase();
    frequencyMap.set(normalized, (frequencyMap.get(normalized) || 0) + 1);
  }

  // ユニークな単語に対してスコアを計算
  const results: ExtractedWordResult[] = [];
  const seen = new Set<string>();

  for (const [word, frequency] of frequencyMap) {
    if (seen.has(word)) continue;
    if (word.length < 2) continue; // 1文字は除外

    seen.add(word);

    const difficultyScore = calculateDifficultyScore(word, language, frequency);

    if (difficultyScore >= threshold) {
      results.push({
        word,
        difficultyScore,
        frequency,
        partOfSpeech: guessPartOfSpeech(word, language),
      });
    }
  }

  // 難易度スコアの高い順にソート
  results.sort((a, b) => b.difficultyScore - a.difficultyScore);

  return results;
}

/**
 * 品詞を推測（簡易版）
 */
function guessPartOfSpeech(word: string, language: string): string {
  if (language === 'ja') {
    // 日本語の品詞推測（簡易）
    if (KATAKANA_REGEX.test(word) && !HIRAGANA_REGEX.test(word)) {
      return 'noun'; // カタカナ語は名詞の可能性が高い
    }
    return 'unknown';
  } else {
    // 英語の品詞推測（接尾辞ベース）
    const lower = word.toLowerCase();

    // 動詞の可能性
    if (
      lower.endsWith('ing') ||
      lower.endsWith('ed') ||
      lower.endsWith('ize') ||
      lower.endsWith('ise')
    ) {
      return 'verb';
    }

    // 形容詞の可能性
    if (
      lower.endsWith('ful') ||
      lower.endsWith('less') ||
      lower.endsWith('ous') ||
      lower.endsWith('ive') ||
      lower.endsWith('able') ||
      lower.endsWith('ible') ||
      lower.endsWith('al') ||
      lower.endsWith('ic')
    ) {
      return 'adjective';
    }

    // 副詞の可能性
    if (lower.endsWith('ly')) {
      return 'adverb';
    }

    // 名詞の可能性
    if (
      lower.endsWith('tion') ||
      lower.endsWith('sion') ||
      lower.endsWith('ment') ||
      lower.endsWith('ness') ||
      lower.endsWith('ity') ||
      lower.endsWith('er') ||
      lower.endsWith('or') ||
      lower.endsWith('ist') ||
      lower.endsWith('ism')
    ) {
      return 'noun';
    }

    return 'unknown';
  }
}

/**
 * 単語の意味を取得（プレースホルダー - 将来は辞書APIと連携）
 */
export async function fetchWordDefinition(
  word: string,
  language: string = 'en'
): Promise<{ meaning: string; example?: string } | null> {
  // TODO: 実際の辞書API（Oxford, Cambridge, goo辞書など）と連携
  // 現在はプレースホルダーとして簡単な定義を返す

  return {
    meaning: `Definition of "${word}" (placeholder)`,
    example: `Example sentence using "${word}".`,
  };
}
