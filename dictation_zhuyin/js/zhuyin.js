/**
 * 臺灣注音 (ㄅㄆㄇㄈ) 查詢、解析與直式排版渲染模組
 * 支援：詞語多音字判斷、輕聲置頂、二三四聲標側邊、自訂注音覆寫語法 例：銀行(ㄧㄣˊ ㄏㄤˊ)
 */
import { ZHUYIN_INVERTED, ZHUYIN_PHRASES } from './zhuyin_dict.js';

const CHAR_TO_ZHUYIN = Object.create(null);
for (const [syllable, chars] of Object.entries(ZHUYIN_INVERTED)) {
  for (const ch of chars) {
    CHAR_TO_ZHUYIN[ch] = syllable;
  }
}

const TONE_MARKS = new Set(['ˊ', 'ˇ', 'ˋ']);

class ZhuyinHelper {
  escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 支援選填自訂注音覆寫語法：例如「銀行(ㄧㄣˊ ㄏㄤˊ)」或「重擔[ㄓㄨㄥˋ ㄉㄢˋ]」
   * 一般純文字會回傳 { word: raw, customSyllables: null }
   */
  parseWordEntry(raw) {
    const str = String(raw || '').trim();
    const match = str.match(/^(.+?)\s*[\(\[（]([^)\]）]+)[\)\]）]$/);
    if (!match) {
      return { word: str, customSyllables: null };
    }
    const word = match[1].trim();
    const syllables = match[2].trim().split(/[\s,，、]+/).filter(Boolean);
    if (syllables.length === 0) {
      return { word, customSyllables: null };
    }
    return { word, customSyllables: syllables };
  }

  /**
   * 解析單一臺灣注音音節，將輕聲點(˙)、聲調(ˊˇˋ)與注音符號分離
   */
  parseSyllable(syllable) {
    let s = String(syllable || '').trim();
    if (!s) {
      return { zhuyin: '', neutral: false, symbols: [], tone: '' };
    }

    let neutral = false;
    if (s.startsWith('˙')) {
      neutral = true;
      s = s.slice(1);
    } else if (s.endsWith('˙')) {
      neutral = true;
      s = s.slice(0, -1);
    }

    let tone = '';
    if (s.length > 0 && TONE_MARKS.has(s[s.length - 1])) {
      tone = s[s.length - 1];
      s = s.slice(0, -1);
    }

    const symbols = Array.from(s);
    const normalized = (neutral ? '˙' : '') + symbols.join('') + tone;
    return { zhuyin: normalized, neutral, symbols, tone };
  }

  /**
   * 取得詞語中每個字對應的注音解析結果
   * 優先序：自訂覆寫 > 多音字詞庫最長匹配 (4->3->2字) > 單字預設注音
   */
  getWordZhuyin(rawWord) {
    const { word, customSyllables } = this.parseWordEntry(rawWord);
    const chars = Array.from(word);
    if (chars.length === 0) return [];

    if (customSyllables && customSyllables.length === chars.length) {
      return chars.map((ch, idx) => ({
        char: ch,
        ...this.parseSyllable(customSyllables[idx])
      }));
    }

    const result = new Array(chars.length);
    let i = 0;
    while (i < chars.length) {
      let matched = false;
      for (let len = Math.min(4, chars.length - i); len >= 2; len--) {
        const seg = chars.slice(i, i + len).join('');
        const phraseZy = ZHUYIN_PHRASES[seg];
        if (phraseZy) {
          const syls = phraseZy.split(/\s+/);
          if (syls.length === len) {
            for (let k = 0; k < len; k++) {
              result[i + k] = {
                char: chars[i + k],
                ...this.parseSyllable(syls[k])
              };
            }
            i += len;
            matched = true;
            break;
          }
        }
      }

      if (!matched) {
        const ch = chars[i];
        const fallback = CHAR_TO_ZHUYIN[ch] || '';
        result[i] = {
          char: ch,
          ...this.parseSyllable(fallback)
        };
        i += 1;
      }
    }

    return result;
  }

  /**
   * 渲染單一直排注音欄位 HTML（輕聲點置頂、二三四聲標右上側）
   */
  renderBopomofoColHTML(parsed) {
    if (!parsed || (parsed.symbols.length === 0 && !parsed.neutral && !parsed.tone)) {
      return '<span class="zy-bopomofo zy-empty"></span>';
    }
    const neutralHTML = parsed.neutral ? '<span class="zy-neutral">˙</span>' : '';
    const symbolsHTML = parsed.symbols
      .map(sym => `<span>${this.escapeHtml(sym)}</span>`)
      .join('');
    const toneHTML = parsed.tone
      ? `<span class="zy-tone">${this.escapeHtml(parsed.tone)}</span>`
      : '';

    return `<span class="zy-bopomofo">${neutralHTML}<span class="zy-body"><span class="zy-symbols">${symbolsHTML}</span>${toneHTML}</span></span>`;
  }

  /**
   * 渲染「國字＋右側直排臺灣注音」HTML
   */
  renderWordWithZhuyinHTML(rawWord, sizeClass = '') {
    const entries = this.getWordZhuyin(rawWord);
    const units = entries.map(entry => {
      return `<span class="zy-char-unit"><span class="zy-hanzi font-kai">${this.escapeHtml(entry.char)}</span>${this.renderBopomofoColHTML(entry)}</span>`;
    }).join('');
    const cls = sizeClass ? `zy-word ${sizeClass}` : 'zy-word';
    return `<span class="${cls}">${units}</span>`;
  }

  /**
   * 渲染「純注音（隱藏國字）」直排 HTML，供翻牌正面提示與看注音寫國字模式使用
   */
  renderZhuyinOnlyHTML(rawWord, sizeClass = '') {
    const entries = this.getWordZhuyin(rawWord);
    const units = entries.map(entry => {
      return `<span class="zy-only-unit">${this.renderBopomofoColHTML(entry)}</span>`;
    }).join('');
    const cls = sizeClass ? `zy-word zy-only-word ${sizeClass}` : 'zy-word zy-only-word';
    return `<span class="${cls}">${units}</span>`;
  }
}

export const zhuyinHelper = new ZhuyinHelper();
