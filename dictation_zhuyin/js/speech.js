/**
 * Web Speech API 國語發音模組 (支援 iPad Safari 原生 zh-TW 高品質臺灣語音)
 * 已針對 iPadOS 最佳化：
 * 1. 優先挑選 優質 (Premium) > 進階/增強 (Enhanced/Natural/Siri) > 一般 zh-TW 語音
 * 2. 修正 cancel() 後立即 speak() 導致開頭第一個字吃音／截斷的問題
 * 3. 支援更廣的語速範圍 (0.35 ~ 1.5)，讓 iPad 上的語速差異明顯可辨
 * 4. 支援「自動連唸兩次（標準 → 慢速）」模式，聽寫更清楚
 */
class SpeechManager {
  constructor() {
    this.synth = window.speechSynthesis;
    this.voices = [];
    this.selectedVoiceURI = '';
    this.twVoice = null;
    this.rate = 0.75; // 適合聽寫的預設稍慢語速
    this.volume = 1.0;
    this.pitch = 1.0;
    this.repeatTwice = false;
    this.isSpeaking = false;
    this._speakToken = 0;
    this._pendingTimers = [];

    if (this.synth) {
      this.loadVoices();
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  loadVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
    this.findBestTwVoice();
  }

  findBestTwVoice() {
    if (!this.voices || this.voices.length === 0) return;

    if (this.selectedVoiceURI) {
      const found = this.voices.find(v => v.voiceURI === this.selectedVoiceURI);
      if (found) {
        this.twVoice = found;
        return;
      }
    }

    const isTaiwanese = (v) => {
      const lang = (v.lang || '').replace('_', '-').toLowerCase();
      const name = (v.name || '').toLowerCase();
      return (
        lang === 'zh-tw' ||
        lang === 'cmn-hant-tw' ||
        lang === 'cmn-tw' ||
        name.includes('taiwan') ||
        name.includes('台灣') ||
        name.includes('臺灣') ||
        name.includes('mei-jia') ||
        name.includes('美佳') ||
        name.includes('hanhan') ||
        name.includes('漢漢')
      );
    };

    const scoreVoice = (v) => {
      const n = (v.name || '').toLowerCase();
      if (n.includes('premium') || n.includes('優質')) return 3;
      if (
        n.includes('enhanced') ||
        n.includes('進階') ||
        n.includes('增強') ||
        n.includes('natural') ||
        n.includes('siri')
      ) return 2;
      return 1;
    };

    const twVoices = this.voices.filter(isTaiwanese);

    if (twVoices.length > 0) {
      twVoices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
      this.twVoice = twVoices[0];
    } else {
      this.twVoice = this.voices.find(v => (v.lang || '').toLowerCase().startsWith('zh')) || null;
    }
  }

  getChineseVoices() {
    if (!this.voices || this.voices.length === 0) {
      this.loadVoices();
    }
    return this.voices.filter(v => {
      const l = (v.lang || '').replace('_', '-').toLowerCase();
      const n = (v.name || '').toLowerCase();
      return l.startsWith('zh') || l.startsWith('cmn') || n.includes('taiwan') || n.includes('chinese');
    });
  }

  setVoice(voiceURI) {
    this.selectedVoiceURI = voiceURI || '';
    this.findBestTwVoice();
  }

  setRate(val) {
    this.rate = Math.max(0.35, Math.min(1.5, parseFloat(val) || 0.75));
  }

  setVolume(val) {
    this.volume = Math.max(0.1, Math.min(1.0, parseFloat(val) || 1.0));
  }

  setRepeatTwice(enabled) {
    this.repeatTwice = !!enabled;
  }

  _schedule(fn, delayMs) {
    const id = setTimeout(() => {
      this._pendingTimers = this._pendingTimers.filter(t => t !== id);
      fn();
    }, delayMs);
    this._pendingTimers.push(id);
    return id;
  }

  _clearTimers() {
    while (this._pendingTimers.length > 0) {
      clearTimeout(this._pendingTimers.pop());
    }
  }

  speak(text, onStart, onEnd, options = {}) {
    if (!this.synth) {
      if (onEnd) onEnd();
      return;
    }

    const wasBusy = !!(this.synth.speaking || this.synth.pending);
    this.stop();

    const token = this._speakToken;
    const shouldRepeat = this.repeatTwice && !options.singlePlay;
    const firstRate = this.rate;
    const secondRate = Math.max(0.4, Number((this.rate - 0.12).toFixed(2)));

    const speakOnce = (rateVal, notifyStart, afterEnd) => {
      if (token !== this._speakToken) return;

      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = rateVal;
      utter.volume = this.volume;
      utter.pitch = this.pitch;

      if (this.twVoice) {
        utter.voice = this.twVoice;
        utter.lang = this.twVoice.lang;
      } else {
        utter.lang = 'zh-TW';
      }

      utter.onstart = () => {
        if (token !== this._speakToken) return;
        this.isSpeaking = true;
        if (notifyStart && onStart) onStart();
      };

      utter.onend = () => {
        if (token !== this._speakToken) return;
        this.isSpeaking = false;
        if (afterEnd) {
          afterEnd();
        } else if (onEnd) {
          onEnd();
        }
      };

      utter.onerror = () => {
        if (token !== this._speakToken) return;
        this.isSpeaking = false;
        if (onEnd) onEnd();
      };

      this.synth.speak(utter);
    };

    const startPlayback = () => {
      if (token !== this._speakToken) return;
      if (shouldRepeat) {
        speakOnce(firstRate, true, () => {
          this._schedule(() => {
            speakOnce(secondRate, false, null);
          }, 650);
        });
      } else {
        speakOnce(firstRate, true, null);
      }
    };

    // iPadOS Safari 在 cancel() 後立刻 speak() 容易截斷開頭音節，稍作緩衝
    if (wasBusy) {
      this._schedule(startPlayback, 80);
    } else {
      startPlayback();
    }
  }

  stop() {
    this._speakToken += 1;
    this._clearTimers();
    if (this.synth && (this.synth.speaking || this.synth.pending)) {
      this.synth.cancel();
    }
    this.isSpeaking = false;
  }
}

export const speech = new SpeechManager();
