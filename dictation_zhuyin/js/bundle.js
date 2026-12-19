// === 音效模組 ===
/**
 * Web Audio API 音效模組 (100% 離線可用，無外部相依)
 */
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTap() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch (e) {}
  }

  playCorrect() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.1); // A5
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {}
  }

  playWrong() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.setValueAtTime(190, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  }

  playSuccess() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const start = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start + idx * 0.1);
        gain.gain.setValueAtTime(0.2, start + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, start + idx * 0.1 + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start + idx * 0.1);
        osc.stop(start + idx * 0.1 + 0.3);
      });
    } catch (e) {}
  }

  playFanfare() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      const start = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start + idx * 0.08);
        gain.gain.setValueAtTime(0.22, start + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, start + idx * 0.08 + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start + idx * 0.08);
        osc.stop(start + idx * 0.08 + 0.4);
      });
    } catch (e) {}
  }

  playTick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch (e) {}
  }

  playTimesUp() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(392.00, now + 0.15);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {}
  }
}

const sound = new SoundEffects();

// === 語音模組 ===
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

const speech = new SpeechManager();


// === 計時器模組 ===
/**
 * 測驗計時器模組 (支援「不限時記錄模式」、「全卷總時長倒數」與「單題倒數」)
 */


class QuizTimer {
  constructor(durationSeconds = 0, isCountdown = false) {
    this.duration = durationSeconds;
    this.isCountdown = isCountdown;
    this.remaining = durationSeconds;
    this.elapsed = 0;
    this.intervalId = null;
    this.isRunning = false;

    this.onTick = null;
    this.onTimeout = null;
  }

  setMode(durationSeconds, isCountdown = false) {
    this.duration = durationSeconds;
    this.isCountdown = isCountdown;
    this.reset();
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;

    this.intervalId = setInterval(() => {
      if (this.isCountdown) {
        this.remaining--;
        this.elapsed++;

        if (this.remaining <= 5 && this.remaining > 0) {
          sound.playTick();
        }

        if (this.onTick) {
          this.onTick(this.remaining, this.duration);
        }

        if (this.remaining <= 0) {
          this.stop();
          sound.playTimesUp();
          if (this.onTimeout) {
            this.onTimeout();
          }
        }
      } else {
        this.elapsed++;
        if (this.onTick) {
          this.onTick(this.elapsed, 0);
        }
      }
    }, 1000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
  }

  reset() {
    this.stop();
    this.remaining = this.duration;
    this.elapsed = 0;
  }

  getElapsedSeconds() {
    return this.elapsed;
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

// === 田字格與注音格畫布核心 ===
/**
 * 田字格 / 米字格 Canvas 手寫核心模組
 * 深度支援 iPad + Apple Pencil 240Hz 高頻採樣、Retina 像素對齊、微位移極速連筆與防手掌誤觸
 */
class TianZiGeCanvas {
  /**
   * @param {HTMLCanvasElement} canvasElement 
   * @param {Object} options 
   */
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d', { willReadFrequently: true });
    
    this.options = Object.assign({
      gridType: 'tian', // 'tian' (田字格) 或 'mi' (米字格)
      gridColor: '#f43f5e',
      lineColor: '#fca5a5',
      inkColor: '#1e293b',
      baseStrokeWidth: 4.8,
      pressureSensitive: true,
      penOnly: false, // 是否僅允許 Apple Pencil (防止手掌誤觸)
      onStrokeEnd: null
    }, options);

    this.isDrawing = false;
    this.isLocked = false;
    this.currentPointerId = null;
    this.strokes = []; // 歷史筆劃 (Array of points)
    this.currentStroke = [];

    this.dpr = window.devicePixelRatio || 1;
    this.initCanvasSize();
    this.bindEvents();
    this.render();
  }

  initCanvasSize() {
    const rect = this.canvas.getBoundingClientRect();
    const height = Math.round(rect.height || 150);
    const width = Math.round(rect.width || Math.round(height * 1.44));

    this.dpr = window.devicePixelRatio || 1;

    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);

    this.canvas.style.width = width + 'px';
    this.canvas.style.height = height + 'px';
    this.canvas.style.touchAction = 'none'; // 強制禁止瀏覽器手勢延遲

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.cssWidth = width;
    this.cssHeight = height;
  }

  bindEvents() {
    const el = this.canvas;
    // 使用 { passive: false } 確保 e.preventDefault() 100% 生效，防止 iOS 瀏覽器手勢攔截與中斷筆劃
    el.addEventListener('pointerdown', (e) => this.onPointerDown(e), { passive: false });
    el.addEventListener('pointermove', (e) => this.onPointerMove(e), { passive: false });
    el.addEventListener('pointerup', (e) => this.onPointerUp(e), { passive: false });
    el.addEventListener('pointercancel', (e) => this.onPointerCancel(e), { passive: false });
  }

  getPointerPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? (this.cssWidth / rect.width) : 1;
    const scaleY = rect.height > 0 ? (this.cssHeight / rect.height) : 1;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      pressure: (e.pressure !== undefined && e.pressure > 0) ? e.pressure : 0.5,
      pointerType: e.pointerType
    };
  }

  onPointerDown(e) {
    if (this.isLocked) return;
    // 若開啟「Apple Pencil 專用模式」，忽略所有手指或手掌誤觸 (touch)
    if (this.options.penOnly && e.pointerType === 'touch') return;

    e.preventDefault();

    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch (err) {}

    this.isDrawing = true;
    this.currentPointerId = e.pointerId;

    const pt = this.getPointerPos(e);
    this.currentStroke = [pt];
    this.drawDot(pt); // 落筆瞬間立即畫點，0 延遲即時反饋
  }

  onPointerMove(e) {
    if (!this.isDrawing || this.isLocked) return;
    if (this.currentPointerId !== null && e.pointerId !== this.currentPointerId) return;

    e.preventDefault();

    // 關鍵升級：支援 iPad Pro/Air 240Hz 高頻採樣 (getCoalescedEvents)
    // 快速運筆、連筆、撇捺時，完整捕獲所有中間微小座標點，絕不掉筆劃！
    const events = (e.getCoalescedEvents && e.getCoalescedEvents().length > 0)
      ? e.getCoalescedEvents()
      : [e];

    for (const ev of events) {
      const pt = this.getPointerPos(ev);
      const len = this.currentStroke.length;
      if (len > 0) {
        const lastPt = this.currentStroke[len - 1];
        const dx = pt.x - lastPt.x;
        const dy = pt.y - lastPt.y;
        // 靈敏度門檻：位移 >= 0.5 像素 (平方 >= 0.25) 即時連線繪製，極度靈敏跟筆
        if (dx * dx + dy * dy >= 0.25) {
          this.currentStroke.push(pt);
          this.drawSegment(lastPt, pt);
        }
      } else {
        this.currentStroke.push(pt);
        this.drawDot(pt);
      }
    }
  }

  onPointerUp(e) {
    if (!this.isDrawing) return;
    if (this.currentPointerId !== null && e.pointerId !== this.currentPointerId) return;
    e.preventDefault();

    this.isDrawing = false;
    this.currentPointerId = null;

    try {
      this.canvas.releasePointerCapture(e.pointerId);
    } catch (err) {}

    if (this.currentStroke.length > 0) {
      this.strokes.push([...this.currentStroke]);
      this.currentStroke = [];
    }

    if (typeof this.options.onStrokeEnd === 'function') {
      this.options.onStrokeEnd();
    }
  }

  onPointerCancel(e) {
    this.onPointerUp(e);
  }

  drawDot(pt) {
    const ctx = this.ctx;
    const p = (pt.pressure !== undefined && pt.pressure > 0) ? pt.pressure : 0.5;
    // 提升最低筆寬，保證輕觸落筆依然清晰有感
    const radius = Math.max(1.8, (this.options.baseStrokeWidth * (this.options.pressureSensitive ? (0.65 + p * 0.8) : 1.0)) / 2);

    ctx.fillStyle = this.options.inkColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSegment(p1, p2) {
    const ctx = this.ctx;
    const p = (p1.pressure + p2.pressure) / 2;
    // 動態筆寬公式：保證輕手快速寫字時筆觸飽滿靈敏，重壓時自然加粗
    const width = this.options.pressureSensitive
      ? Math.max(2.8, this.options.baseStrokeWidth * (0.65 + p * 0.8))
      : this.options.baseStrokeWidth;

    ctx.strokeStyle = this.options.inkColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = width;

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }

  render() {
    const ctx = this.ctx;
    const w = this.cssWidth;
    const h = this.cssHeight;

    ctx.clearRect(0, 0, w, h);

    // 1. 繪製田字格 / 米字格背景
    this.drawBackgroundGrid(ctx, w, h);

    // 2. 繪製所有歷史筆劃
    for (const stroke of this.strokes) {
      if (stroke.length === 0) continue;
      if (stroke.length === 1) {
        this.drawDot(stroke[0]);
        continue;
      }

      for (let i = 1; i < stroke.length; i++) {
        this.drawSegment(stroke[i - 1], stroke[i]);
      }
    }
  }

  drawBackgroundGrid(ctx, w, h) {
    ctx.save();

    // 溫潤米白紙張質感
    ctx.fillStyle = '#fffefc';
    ctx.fillRect(0, 0, w, h);

    const pad = 2;
    const hasZhuyinCol = w > h + 20;
    const sqSize = hasZhuyinCol ? h : w;
    const bw = sqSize - pad * 2;
    const bh = h - pad * 2;

    // 右側注音格溫潤底色 (若有足夠寬度)
    if (hasZhuyinCol) {
      const zx = sqSize - pad;
      const zw = (w - pad) - zx;
      ctx.fillStyle = '#fffaf2';
      ctx.fillRect(zx, pad, zw, bh);
    }

    // 輔助虛線 (左側國字格)
    ctx.strokeStyle = this.options.lineColor;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 5]);

    // 水平中心線
    ctx.beginPath();
    ctx.moveTo(pad, h / 2);
    ctx.lineTo(sqSize - pad, h / 2);
    ctx.stroke();

    // 垂直中心線
    ctx.beginPath();
    ctx.moveTo(sqSize / 2, pad);
    ctx.lineTo(sqSize / 2, h - pad);
    ctx.stroke();

    // 米字格對角虛線
    if (this.options.gridType === 'mi') {
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(pad, pad);
      ctx.lineTo(sqSize - pad, h - pad);
      ctx.moveTo(sqSize - pad, pad);
      ctx.lineTo(pad, h - pad);
      ctx.stroke();
    }

    // 右側注音格輔助虛線與提示文字
    if (hasZhuyinCol) {
      const zx = sqSize - pad;
      const zw = (w - pad) - zx;

      ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.lineWidth = 1.0;
      ctx.setLineDash([4, 4]);

      // 三等分橫線（聲母 / 介音 / 韻母）
      ctx.beginPath();
      ctx.moveTo(zx, h / 3);
      ctx.lineTo(w - pad, h / 3);
      ctx.moveTo(zx, (h * 2) / 3);
      ctx.lineTo(w - pad, (h * 2) / 3);
      ctx.stroke();

      // 聲調區垂直虛線 (ˊ ˇ ˋ)
      const toneX = zx + zw * 0.72;
      ctx.beginPath();
      ctx.moveTo(toneX, pad);
      ctx.lineTo(toneX, h - pad);
      ctx.stroke();

      // 底部淡色標籤
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.4)';
      ctx.font = 'bold 10px -apple-system, "PingFang TC", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('注音', zx + zw / 2, h - pad - 4);
    }

    // 外邊框與國字/注音分隔線 (紅色實線)
    ctx.setLineDash([]);
    ctx.strokeStyle = this.options.gridColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad, pad, w - pad * 2, bh);

    if (hasZhuyinCol) {
      ctx.beginPath();
      ctx.moveTo(sqSize - pad, pad);
      ctx.lineTo(sqSize - pad, h - pad);
      ctx.stroke();
    }

    ctx.restore();
  }

  getStrokes() {
    return JSON.parse(JSON.stringify(this.strokes));
  }

  setStrokes(strokes) {
    this.strokes = strokes ? JSON.parse(JSON.stringify(strokes)) : [];
    this.render();
  }

  undo() {
    if (this.isLocked || this.strokes.length === 0) return;
    this.strokes.pop();
    this.render();
  }

  clear() {
    if (this.isLocked) return;
    this.strokes = [];
    this.currentStroke = [];
    this.render();
  }

  setLocked(locked) {
    this.isLocked = !!locked;
    if (this.isLocked) {
      this.isDrawing = false;
      this.canvas.parentElement?.classList.add('locked');
    } else {
      this.canvas.parentElement?.classList.remove('locked');
    }
  }

  toDataURL() {
    return this.canvas.toDataURL('image/png');
  }

  hasContent() {
    return this.strokes.length > 0;
  }
}


// === 題庫管理模組 ===
/**
 * 題庫管理模組 (相容並共享 gifted_s_word_banks 題庫)
 */

const STORAGE_KEY_BANKS = 'gifted_s_word_banks';
const STORAGE_KEY_ACTIVE_BANK = 'gifted_s_active_bank_id';

const DEFAULT_BANKS = [
  {
    id: 'bank-default-1',
    name: '國語常用生字測驗 (20題)',
    words: [
      '學校', '老師', '同學', '讀書', '寫字',
      '美麗', '高興', '遵守', '禮貌', '感謝',
      '太陽', '月亮', '森林', '海洋', '希望',
      '勇氣', '努力', '快樂', '健康', '和平'
    ],
    createdAt: Date.now()
  },
  {
    id: 'bank-default-2',
    name: '基礎單字練習 (10題)',
    words: ['春', '夏', '秋', '冬', '山', '水', '花', '鳥', '風', '雨'],
    createdAt: Date.now()
  }
];

class BankManager {
  constructor() {
    this.banks = [];
    this.activeBankId = null;
    this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BANKS);
      if (saved) {
        this.banks = JSON.parse(saved);
      } else {
        this.banks = [...DEFAULT_BANKS];
        this.saveToStorage();
      }

      const activeId = localStorage.getItem(STORAGE_KEY_ACTIVE_BANK);
      if (activeId && this.banks.some(b => b.id === activeId)) {
        this.activeBankId = activeId;
      } else if (this.banks.length > 0) {
        this.activeBankId = this.banks[0].id;
      }
    } catch (e) {
      console.error('Failed to load banks:', e);
      this.banks = [...DEFAULT_BANKS];
      this.activeBankId = this.banks[0].id;
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_BANKS, JSON.stringify(this.banks));
      if (this.activeBankId) {
        localStorage.setItem(STORAGE_KEY_ACTIVE_BANK, this.activeBankId);
      }
    } catch (e) {
      console.error('Failed to save banks:', e);
    }
  }

  getBanks() {
    return this.banks;
  }

  getActiveBank() {
    return this.banks.find(b => b.id === this.activeBankId) || this.banks[0] || null;
  }

  setActiveBank(id) {
    if (this.banks.some(b => b.id === id)) {
      this.activeBankId = id;
      this.saveToStorage();
    }
  }

  addBank(name, rawText) {
    const words = this.parseWords(rawText);
    if (words.length === 0) return null;

    const newBank = {
      id: 'bank-' + Date.now(),
      name: name.trim() || '未命名題庫',
      words: words,
      createdAt: Date.now()
    };

    this.banks.push(newBank);
    this.activeBankId = newBank.id;
    this.saveToStorage();
    return newBank;
  }

  updateBank(id, name, rawText) {
    const bank = this.banks.find(b => b.id === id);
    if (!bank) return false;

    const words = this.parseWords(rawText);
    if (words.length === 0) return false;

    bank.name = name.trim() || bank.name;
    bank.words = words;
    this.saveToStorage();
    return true;
  }

  deleteBank(id) {
    if (this.banks.length <= 1) {
      alert('至少需要保留一個題庫！');
      return false;
    }

    this.banks = this.banks.filter(b => b.id !== id);
    if (this.activeBankId === id) {
      this.activeBankId = this.banks[0].id;
    }
    this.saveToStorage();
    return true;
  }

  parseWords(rawText) {
    if (!rawText) return [];
    const separators = /[\n,，、\s\t]+/;
    return rawText
      .split(separators)
      .map(w => w.trim())
      .filter(w => w.length > 0);
  }

  exportJSON() {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(this.banks, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `dictation_word_banks_${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchorElem.click();
  }

  importJSON(jsonString) {
    try {
      const imported = JSON.parse(jsonString);
      if (!Array.isArray(imported)) throw new Error('題庫格式錯誤');

      let validCount = 0;
      imported.forEach(item => {
        if (item.name && Array.isArray(item.words) && item.words.length > 0) {
          const exists = this.banks.some(b => b.id === item.id);
          const newId = exists ? 'bank-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4) : (item.id || 'bank-' + Date.now());
          this.banks.push({
            id: newId,
            name: item.name,
            words: item.words,
            createdAt: item.createdAt || Date.now()
          });
          validCount++;
        }
      });

      if (validCount > 0) {
        this.saveToStorage();
        return true;
      }
      return false;
    } catch (e) {
      console.error('Import failed:', e);
      return false;
    }
  }
}

const bankManager = new BankManager();

// === 測驗紀錄與錯題模組 ===
/**
 * 測驗歷次紀錄與錯題管理模組
 * 遵循指示：不儲存寫字圖片樣子，只記錄該題的文字與對錯狀態！
 */

const STORAGE_KEY_RECORDS = 'gifted_s_zhuyin_exam_records';

class RecordsManager {
  constructor() {
    this.records = [];
    this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECORDS);
      if (saved) {
        this.records = JSON.parse(saved);
      } else {
        this.records = [];
      }
    } catch (e) {
      console.error('Failed to load exam records:', e);
      this.records = [];
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(this.records));
    } catch (e) {
      console.error('Failed to save exam records:', e);
    }
  }

  getRecords() {
    return [...this.records].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }

  addRecord({ bankName, totalCount, correctCount, wrongCount, score, wrongWords, items }) {
    const newRecord = {
      id: 'rec_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      timestamp: Date.now(),
      dateStr: new Date().toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }),
      bankName: bankName || '常用生字',
      totalCount: totalCount,
      correctCount: correctCount,
      wrongCount: wrongCount,
      score: score,
      wrongWords: wrongWords || [], // 僅儲存題目文字！
      items: (items || []).map(item => ({
        word: item.word,
        isCorrect: !!item.isCorrect
      }))
    };

    this.records.unshift(newRecord);
    this.saveToStorage();
    return newRecord;
  }

  deleteRecord(id) {
    this.records = this.records.filter(r => r.id !== id);
    this.saveToStorage();
  }

  clearAll() {
    this.records = [];
    this.saveToStorage();
  }

  getOverallStats() {
    const total = this.records.length;
    if (total === 0) {
      return { totalTests: 0, avgScore: 0, totalWrongCount: 0 };
    }

    const totalScore = this.records.reduce((sum, r) => sum + (r.score || 0), 0);
    const totalWrong = this.records.reduce((sum, r) => sum + ((r.wrongWords && r.wrongWords.length) || 0), 0);

    return {
      totalTests: total,
      avgScore: Math.round(totalScore / total),
      totalWrongCount: totalWrong
    };
  }

  getTopWrongWords(limit = 10) {
    const freqMap = {};
    for (const rec of this.records) {
      if (Array.isArray(rec.wrongWords)) {
        for (const w of rec.wrongWords) {
          if (!w) continue;
          freqMap[w] = (freqMap[w] || 0) + 1;
        }
      }
    }

    const list = Object.keys(freqMap).map(w => ({ word: w, count: freqMap[w] }));
    list.sort((a, b) => b.count - a.count);
    return list.slice(0, limit);
  }
}

const recordsManager = new RecordsManager();

// === 離線臺灣注音字典 ===
/**
 * 離線臺灣教育部標準注音字典 (ㄅㄆㄇㄈ)
 * Data derived from libchewing-data (https://github.com/chewing/libchewing-data), LGPL-2.1-or-later.
 */

const ZHUYIN_INVERTED = {"ㄅㄚ":"仈八叭哵岜巴扒捌朳玌疤笆粑羓芭豝釟","ㄅㄚˇ":"把鈀靶","ㄅㄚˊ":"抜拔柭炦秡胈茇菝詙跋軷鈸颰魃鮁鼥","ㄅㄚˋ":"垻壩弝灞爸猈皅矲罷耙覇霸","ㄅㄚ˙":"吧杷琶罢","ㄅㄛ":"剝啵岥嶓撥波玻癶盋砵碆紴缽肑菠袚襏蹳鉢餑驋鱍","ㄅㄛˇ":"簸蚾跛","ㄅㄛˊ":"伯侼僰勃博叐妭帛愽懪挬搏敀柏桲欂泊浡渤牔犮犻猼礡箔簙糪胉脖膊舶艊苩荸葧蔔襮謈踄踣郣鉑鋍鎛鑮餺馛馞駁駮髆髉鮊鵓鸔","ㄅㄛˋ":"亳挀捭播擘檗檘薜蘗譒","ㄅㄞ":"掰","ㄅㄞˇ":"佰摆擺栢百粨絔襬","ㄅㄞˊ":"白","ㄅㄞˋ":"庍拜拝敗稗粺贁","ㄅㄟ":"伓俾偝卑埤悲揹杯桮椑盃碑綼背萆藣裨錃鵯","ㄅㄟˇ":"北","ㄅㄟˋ":"俻倍偹備僃僻哱奰孛悖愂憊旇梖焙牬犕狽珼琲碚糒蓓蛽被褙誖貝軰輩邶郥鄁鋇鼰","ㄅㄟ˙":"唄","ㄅㄠ":"剥包孢枹笣胞苞蕔裦褒襃闁靤齙","ㄅㄠˇ":"保堡媬宝宲寚寳寶怉珤緥葆褓賲飽駂鳵鴇","ㄅㄠˊ":"瓝窇薄雹","ㄅㄠˋ":"儤刨嚗報忁报抱暴煲煿爆犦菢虣袌豹趵鉋鑤骲鮑","ㄅㄢ":"扳搬攽斑斒朌班瘢肦般虨螌褩辬頒","ㄅㄢˇ":"坂昄板版瓪粄舨蝂鈑闆阪","ㄅㄢˋ":"伴办半姅怑扮拌湴爿瓣秚絆辦鉡靽","ㄅㄣ":"倴奔泍渀犇賁錛","ㄅㄣˇ":"夲奙本楍畚苯","ㄅㄣˋ":"坌捹撪桳笨逩","ㄅㄤ":"傍垹峀帮幇幚幫梆沯縍邦邫鞤","ㄅㄤˇ":"榜牓綁膀","ㄅㄤˋ":"塝棒棓甏磅稖艕蒡蚄蚌謗鎊髈","ㄅㄥ":"伻塴奟崩嵭弸祊絣繃閍","ㄅㄥˇ":"埲玤琫菶誁鞛","ㄅㄥˊ":"甭","ㄅㄥˋ":"埄挷搒泵洴綳蜯跰蹦迸","ㄅㄧ":"偪屄毴皀稫螕豍逼","ㄅㄧˇ":"佊匕妣彼朼柀比滗潷疕秕笔筆粃舭蚍袐貏鄙","ㄅㄧˊ":"鼻","ㄅㄧˋ":"佖吡啚嗶坒堛壁夶妼婢嬖孹幣庇庳廦弊弻弼彃必怭怶愊愎拂敝斃枈柫柲梐楅毖泌湢滭煏熚狴獘獙珌璧畀畁畢疪痹痺皕睤睥碧祕箄箅箆篦篳粊縪繴罼聛腷臂芘苾蓖蓽蔽虑蜌襒襞襣觱詖豼貱贔蹕躃躄辟避邲鄨鄪鉍鎞鏎鐴鐾閇閉閟陛鞸韠飶饆馝駜驆骳髀魓鮅鰏鵖鷝鷩鼊","ㄅㄧㄝ":"憋虌鱉鼈龞","ㄅㄧㄝˇ":"癟蛂","ㄅㄧㄝˊ":"別别咇徶莂蟞蹩","ㄅㄧㄝˋ":"彆","ㄅㄧㄠ":"儦嘌墂幖彪徱摽杓標滮瀌熛爂猋瘭磦穮脿膘臕蔈藨謤贆鏢鑣颩颮颷飆飇飈飊驫髟麃","ㄅㄧㄠˇ":"俵婊檦表裱褾諘錶","ㄅㄧㄠˋ":"鰾","ㄅㄧㄢ":"柉楄煸牑猵獱甂砭稨箯籩編蝙边邉邊鍽鞭鯾鯿","ㄅㄧㄢˇ":"匾惼扁碥窆糄萹藊褊貶","ㄅㄧㄢˋ":"便卞変弁忭抃揙昪汳汴玣緶艑苄覍變辡辧辨辮辯釆閞鴘","ㄅㄧㄣ":"儐娦彬斌椕檳殡汃浜滨濱濵瀕璸穦繽蠙豩豳賓賔邠鑌霦顮馪驞髩鬂","ㄅㄧㄣˋ":"擯殯臏髕鬢鶣","ㄅㄧㄥ":"仌兵冰并幷掤栟梹氷","ㄅㄧㄥˇ":"丙庰怲昞昺柄炳眪禀秉稟窉苪蛃邴鈵鉼陃鞞餅餜餠","ㄅㄧㄥˋ":"並併倂偋傡寎开抦摒栤棅病竝逬靐鮩鵧","ㄅㄨ":"峬庯晡逋餔鯆鵏","ㄅㄨˇ":"卜哺埔捕獛補鳪","ㄅㄨˊ":"不醭","ㄅㄨˋ":"佈咘埠布廍徏怖悑捗柨步歨歩篰簿荹蔀部郶鈽餢","ㄆㄚ":"啪夿妑舥葩蚆趴","ㄆㄚˊ":"欛潖爬筢跁","ㄆㄚˋ":"帊帕帞怕絈袙","ㄆㄛ":"坡昁汖潑癹翍鉕鏺陂","ㄆㄛˇ":"剖叵尀笸箥頗駊","ㄆㄛˊ":"嘙婆櫇皤蔢鄱","ㄆㄛˋ":"奤岶廹洦湐烞狛珀破砶粕蒪迫醱釙魄","ㄆㄞ":"拍","ㄆㄞˇ":"俖","ㄆㄞˊ":"俳徘排棑牌猅簰輫","ㄆㄞˋ":"派湃蒎鎃","ㄆㄟ":"呸坏坯垺岯披柸胚衃醅","ㄆㄟˇ":"昢琣","ㄆㄟˊ":"培毰荖裴賠邳陪陫","ㄆㄟˋ":"伂佩姵帔斾旆沛浿珮笩翇苝轡配霈馷","ㄆㄠ":"抛拋脬","ㄆㄠˇ":"跑","ㄆㄠˊ":"匏咆庖炰爮狍瓟袍軳鞄麅","ㄆㄠˋ":"奅泡炮疱皰砲礟礮髱麭","ㄆㄡ":"吥娝","ㄆㄡˇ":"勏咅哣婄犃瓿","ㄆㄡˊ":"抔抙捊掊箁裒錇","ㄆㄢ":"攀潘眅","ㄆㄢˇ":"坢","ㄆㄢˊ":"媻幋搫柈槃瀊盤磐磻縏胖蒰蟠跘踫蹣鎜鞶","ㄆㄢˋ":"冸判叛拚沜泮溿炍牉畔盼袢襻詊鋬鑻頄頖","ㄆㄣ":"噴歕","ㄆㄣˇ":"呠翉翸","ㄆㄣˊ":"湓瓫盆葐","ㄆㄤ":"乓滂胮膖霶","ㄆㄤˇ":"嗙耪覫","ㄆㄤˊ":"厖嫎尨庬彷徬旁篣舽螃逄雱龎龐","ㄆㄤˋ":"炐肨","ㄆㄥ":"匉嘭怦恲抨梈漰澎烹砰硑硼磞胓軯閛駍","ㄆㄥˇ":"捧淎皏","ㄆㄥˊ":"倗傰塜塳彭憉朋棚槰樥浲淜漨痭稝竼篷纄膨芃蓬蘕蟚蟛輣錋鑝韸韼騯髼鬅鬔鵬","ㄆㄥˋ":"堋掽椪碰","ㄆㄧ":"丕伾劈匹妚怌悂憵批抷炋狉狓砒磇秛秠紕耚肧豾釽鈈鈹鉟銔阫霹駓髬鮍鴄","ㄆㄧˇ":"仳噽嚭圮崥嶏庀疋痞癖脴苉苤諀","ㄆㄧˊ":"啤壀朇枇毗毘毞沘渒焷犤玭琵疲皮笓篺羆肶脾膍蚽蜱螷蠯貔郫鈚錍阰陴隦魮魾鼙","ㄆㄧˋ":"媲屁揊擗淠潎澼濞甓礔礕譬闢髲鷿鸊","ㄆㄧㄝ":"撆撇氕瞥","ㄆㄧㄝˇ":"丿鐅","ㄆㄧㄝˋ":"嫳","ㄆㄧㄠ":"僄慓旚暼漂翲薸螵闝飃飄魒","ㄆㄧㄠˇ":"殍犥皫瞟縹莩醥顠","ㄆㄧㄠˊ":"嫖淲瓢","ㄆㄧㄠˋ":"剽勡彯票篻驃","ㄆㄧㄢ":"偏媥犏篇翩貵頨","ㄆㄧㄢˇ":"覑","ㄆㄧㄢˊ":"楩胼腁諞賆蹁駢騈骿","ㄆㄧㄢˋ":"徧片遍騗騙","ㄆㄧㄣ":"姘拼涄礗","ㄆㄧㄣˇ":"品嘂","ㄆㄧㄣˊ":"嚬嬪琕矉蘋貧頻顰","ㄆㄧㄣˋ":"牝聘","ㄆㄧㄥ":"乒娉砯聠覮頩","ㄆㄧㄥˊ":"俜凭凴呯坪屏屛帡帲幈平慿憑枰泙炾玶瓶甁甹秤竮箳簈缾艵苹荓萍蓱薲蚲蛢評軿輧郱鮃","ㄆㄨ":"仆噗扑抪撲擈攴炇痡瞨舖豧鋪陠","ㄆㄨˇ":"圃普暜氆浦溥潽烳誧諩譜鐠","ㄆㄨˊ":"僕匍圤墣幞朴樸檏濮璞穙纀脯莆菐菩葡蒱蒲襆襥蹼轐酺鏷","ㄆㄨˋ":"堢曓曝瀑","ㄇㄚ":"媽嬤嬷螞","ㄇㄚˇ":"溤瑪碼鎷馬鰢鷌","ㄇㄚˊ":"犘痲蔴麻麼","ㄇㄚˋ":"傌榪獁睰禡罵閁駡鬕","ㄇㄚ˙":"嗎嘛尛蟆蟇麽","ㄇㄛ":"摸","ㄇㄛˇ":"懡抹","ㄇㄛˊ":"劘嚩嫫摩摹擵无模磨糢膜藦蘑謨謩譕饃饝髍魔","ㄇㄛˋ":"万冒嗼嘜圽塻墨妺嫼寞帓慔昩暯末枺歾歿殁沫漠爅獏瘼皌眽瞐瞙秣粖縸纆耱脈茉莈莫蛨蟔袹覛貃貉貊貘鄚銆鏌陌霡霢靺頮驀魩默黙","ㄇㄜ˙":"嚜","ㄇㄞˇ":"嘪蕒買鷶","ㄇㄞˊ":"埋薶霾","ㄇㄞˋ":"佅勱売眿脉蝐衇賣邁麥麦","ㄇㄟˇ":"媄媺嬍嵄挴毎每浼渼燘美羙鎂黣","ㄇㄟˊ":"呅堳塺媒嵋徾攗枚梅楣楳槑沒没湄湈煤猸玫珻瑂眉睂禖脄脢腜苺莓葿郿酶鋂霉鶥黴","ㄇㄟˋ":"妹媚寐抺昧沬煝瑁痗眛睸祙篃蝞袂跊韎鬽魅","ㄇㄠ":"猫貓","ㄇㄠˇ":"卯峁戼昴泖茆鉚","ㄇㄠˊ":"乇堥媌嫹嵍旄枆毛渵牦矛緢罞芼茅蝥蟊軞酕錨髦髳鶜","ㄇㄠˋ":"冃冐媢帽懋暓楙毷皃眊瞀耄艒茂萺袤覒貌貿鄮","ㄇㄡˇ":"冇某牡踇","ㄇㄡˊ":"侔劺呣哞洠牟眸繆蛑謀鉾鍪鞪鴾麰","ㄇㄡˋ":"愗柕","ㄇㄢˇ":"屘満滿矕鏋","ㄇㄢˊ":"悗慲槾漫璊瞞蛮蟎蠻謾鞔顢饅鬗鬘鰻","ㄇㄢˋ":"僈墁嫚幔慢摱曼澫澷熳縵蔄蔓鏝","ㄇㄣ":"悶燜","ㄇㄣˇ":"暪","ㄇㄣˊ":"捫斖樠穈菛虋鍆門閅","ㄇㄣˋ":"懣","ㄇㄣ˙":"們","ㄇㄤˇ":"壾汒漭硥茻莽莾蟒蠎","ㄇㄤˊ":"吂哤奀娏忙恾朚杗氓浝牻痝盲盳硭笀芒茫蘉蛖邙釯鋩駹鸏","ㄇㄥˇ":"勐懞懵猛瓾艋蜢蠓錳鯭鼆","ㄇㄥˊ":"儚冡幪曚朦橗檬氋溕濛獴甍甿盟瞢矇矒礞艨莔萌蒙蕄虻蝱鄳鄸雺霿靀顭饛鯍","ㄇㄥˋ":"夢夣孟懜梦霥","ㄇㄧ":"咪瞇","ㄇㄧˇ":"侎孊弭敉洣渳濔灖眫眯米羋葞蔝銤靡","ㄇㄧˊ":"冞弥彌怽戂擟攠檷瀰爢狝猕獼瓕禰籋糜縻罙蒾蘪蘼詸謎迷醚醾醿釄镾鸍麊麋麛","ㄇㄧˋ":"冪嘧囸塓宓宻密峚幎幦榓樒櫁汨淧滵漞濗秘糸羃蔤藌蜜蠠覓覔謐鑖鼏","ㄇㄧㄝ":"乜咩","ㄇㄧㄝˋ":"幭懱搣櫗滅瀎烕眜礣篾蔑薎蠛衊覕鱴鴓","ㄇㄧㄠ":"喵","ㄇㄧㄠˇ":"仦仯劰杪杳淼渺眇秒篎緲藐邈","ㄇㄧㄠˊ":"描瞄苗鱙鶓","ㄇㄧㄠˋ":"妙庙庿廟玅","ㄇㄧㄡˋ":"謬","ㄇㄧㄢˇ":"丏俛偭免冕勉勔喕娩愐汅沔湎眄矊絻緬莬靦鮸鰵","ㄇㄧㄢˊ":"婂媔嬵宀棉檰櫋眠矏綿緜臱芇蝒","ㄇㄧㄢˋ":"糆面靣麪麫麵","ㄇㄧㄣˇ":"僶刡勄愍慜憫抿敃敏敯泯湣潣澠皿笢簢閔閩黽黾","ㄇㄧㄣˊ":"冺姄岷崏忞忟怋捪旻旼暋民玟珉琘瑉痻盿砇碈緍緡罠苠賯鈱錉鍲閺","ㄇㄧㄥˇ":"凕姳慏眳茗酩","ㄇㄧㄥˊ":"佲冥名嫇明暝朙榠洺溟熐猽眀瞑蓂螟覭詺鄍銘鳴","ㄇㄧㄥˋ":"命","ㄇㄨˇ":"姆姥娒峔拇母牳畂畆畝畞畮砪胟鉧","ㄇㄨˊ":"墲恈橅毪氁","ㄇㄨˋ":"冖募坶墓幂幕幙慕暮木朷楘樢毣沐炑牧狇目睦穆苜莯蚞鉬雮霂鶩","ㄈㄚ":"伐傠彂栰發瞂","ㄈㄚˇ":"法鍅髪髮","ㄈㄚˊ":"乏佱坺垡姂灋疺砝筏罰罸茷藅閥","ㄈㄚˋ":"珐琺","ㄈㄛˊ":"仏佛坲","ㄈㄟ":"啡妃婓婔扉渄猆緋菲蜚裶霏非靟飛飝餥馡騑騛","ㄈㄟˇ":"匪奜悱斐朏棐榧篚翡蕜裵誹","ㄈㄟˊ":"淝肥腓萉蜰","ㄈㄟˋ":"俷剕厞吠墢屝廃廢怫昲曊橃櫠濷狒疿痱癈砩肺胇芾蕟蟦費鐨靅鯡鼣","ㄈㄡˇ":"否殕缶缹缻鴀","ㄈㄡˊ":"剻紑罘芣","ㄈㄢ":"僠噃嬏帆幡忛憣旛畨番籓繙翻蕃轓飜鱕","ㄈㄢˇ":"反返魬","ㄈㄢˊ":"凡凢凣勫匥墦杋棥樊橎瀪瀿煩燔璠礬笲籵繁羳膰舤舧薠藩蘩蠜襎蹯釩鐇颿鷭","ㄈㄢˋ":"仮奿嬔梵氾汎泛滼犯畈盕笵範范訉販軓軬輽鄤飯飰","ㄈㄣ":"分吩岎帉昐朆梤棻氛玢砏紛翂芬衯訜酚鈖雰餴饙鳻","ㄈㄣˇ":"粉黺","ㄈㄣˊ":"墳妢幩弅枌棼汾濆炃焚羒蒶蕡蚠蚡豶轒鐼馚馩黂鼖鼢","ㄈㄣˋ":"份僨喯坆坋坟奮忿憤橨瀵燌燓獖秎糞羵膹隫魵鱝","ㄈㄤ":"匚坊妨方枋汸淓牥肪芳趽邡鈁","ㄈㄤˇ":"仿倣旊昉昘瓬眆紡舫訪髣鴋鶭","ㄈㄤˊ":"埅房防魴鰟","ㄈㄤˋ":"放","ㄈㄥ":"丰仹偑僼凨凬凮堼妦寷封峯峰崶捀桻楓檒湗灃烽熢犎猦瘋盽碸篈葑蘴蜂蠭豐鄷酆鋒鏠靊風飌麷","ㄈㄥˇ":"唪覂","ㄈㄥˊ":"堸夆摓渢縫艂莑逢馮","ㄈㄥˋ":"俸凤奉焨煈綘諷賵鳯鳳鴌","ㄈㄧㄠˋ":"覅","ㄈㄨ":"伕呋夫姇娐孚孵尃怤懯敷旉柎泭玞璷砆稃筟箙粰糐紨綒罦肤胕膚荴衭趺跗邞鄜鈇鳺麩麬麱","ㄈㄨˇ":"俌俯冹凂呒娬府弣抚拊捬撫斧暊滏焤甫盙秿簠腐腑蚥蜅軵輔郙釜頫黼","ㄈㄨˊ":"乀伏俘刜匐咈哹垘岪巿帗幅弗彿扶服枎栿桴棴氟沷沸洑浮涪澓炥烰玸琈甶畉畐畗祓福符笰紱紼絥綍縛艀艴芙苻茀茯菔葍虙蚨蜉蝠袱諨踾輻郍郛酻鉘鉜鞴韍韛颫髴鮄鳧鴔鵩鶝黻","ㄈㄨˋ":"仅付偩傅冨副咐圑坿复婏婦媍嬎富峊復椱榑父疈癁祔稪竎緮腹萯蕧蚹蛗蝜蝮袝複褔覆訃詂負賦賻赴輹鍑鍢阜附陚雬馥駙鮒鰒","ㄈㄨㄥˋ":"甮","ㄉㄚ":"咑搭撘溚瘩耷褡躂","ㄉㄚˇ":"打","ㄉㄚˊ":"匒叠呾噠妲怛曡炟畣疉笪答繨荅薘蟽褟詚譗達鎝鐽靼韃","ㄉㄚˋ":"大","ㄉㄜˊ":"徳德恴悳惪淂","ㄉㄜ˙":"地得的","ㄉㄞ":"呆懛獃鮘","ㄉㄞˇ":"傣歹歺逮","ㄉㄞˋ":"亣代侢埭岱帒帯帶廗待忕怠戴柋殆汏瀻玳瑇簤紿緿艜袋襶貸跢蹛軚軩迨酨隶霴靆鴏黛黱","ㄉㄠ":"刀刂叨幍忉氘灲舠釖魛","ㄉㄠˇ":"壔導島嶋嶌嶹搗擣祷禂禱隝隯","ㄉㄠˊ":"捯","ㄉㄠˋ":"倒到噵幬悼檤瓙盗盜稲稻纛翿菿衜衟蹈軇轁道鞱","ㄉㄡ":"侸兜兠剅吺唗篼蔸郖都","ㄉㄡˇ":"抖敨斗枓蚪陡","ㄉㄡˋ":"斣梪毭浢狵痘竇脰荳豆逗鋀闘餖鬥鬦鬪鬬鬭","ㄉㄢ":"丹儋勯匰單妉媅惮担擔殫甔眈砃簞耼耽聃聸襌躭鄲酖頕鷤","ㄉㄢˇ":"丼亶刐撢撣澸玬瓭疸紞胆膽衴黵","ㄉㄢˋ":"但僤啖啗啿嘽嚪帎幨彈憚憺旦暺柦氮沊泹淡潬澹灗狚癉癚窞繵腅臽舕萏蛋蜑觛誕贉鉭霮馾駳髧鴠","ㄉㄤ":"儅澢璫當簹艡襠鐺","ㄉㄤˇ":"党擋攩檔欓灙譡讜黨","ㄉㄤˋ":"圵宕崵嵣当愓挡氹璗瓽盪瞊碭礑簜菪蕩蘯蟷趤逿闣雼","ㄉㄤ˙":"噹","ㄉㄥ":"噔嬁灯燈璒登竳簦豋鐙","ㄉㄥˇ":"戥等","ㄉㄥˋ":"僜凳墱嶝櫈瞪磴覴蹬邆邓鄧隥霯","ㄉㄧ":"仾低埞墑奃彽氐滴熵磾羝菂袛趆鍉隄鞮","ㄉㄧˇ":"呧坘坻底弤扺抵掋柢牴砥聜茋菧觝詆軧邸阺","ㄉㄧˊ":"唙嘀嚁嫡廸拞敵条梑樤滌潪狄笛篴籴糴翟苖荻蔋蔐藋藡蠗覿豴蹢迪鏑靮頔鸐","ㄉㄧˋ":"偙僀啇坔埊墆娣媂嵽嶳帝弟怟旳杕梊棣楴樀渧焍玓珶甋睇碲祶禘第締腣苐蒂蔕虳螮裭諦踶軑递逓遞釱馰骶","ㄉㄧㄝ":"嗲爹","ㄉㄧㄝˊ":"咥喋垤堞峌嶀恎惵戜挕昳楪殜牒瓞疊眣眰碟絰耊耋聑胅臷艓苵蜨蝶螲褋褺詄諜趃跌跕蹀迭镻鞢鰈","ㄉㄧㄠ":"凋刁刟叼奝彫扚殦琱瞗碉虭蛁貂雕鮉鯛鳭鵰鼦","ㄉㄧㄠˇ":"屌","ㄉㄧㄠˋ":"伄吊弔掉瘹窵竨莜蓧訋誂釣鈟銚銱鋽魡","ㄉㄧㄡ":"丟丢厾銩","ㄉㄧㄢ":"傎厧嵮巓巔掂攧敁槇槙滇瘨癲蹎顚顛齻","ㄉㄧㄢˇ":"典奌婰敟点琠碘蕇錪點","ㄉㄧㄢˋ":"佃坫墊壂奠婝店惦扂橂殿淀澱玷琔甸痁癜磹簟蜔踮鈿阽電靛驔","ㄉㄧㄥ":"丁仃叮帄玎疔盯虰酊釘靪","ㄉㄧㄥˇ":"奵嵿檙濎薡頂鼎鼑","ㄉㄧㄥˋ":"啶娗定忊掟椗矴碇碠磸萣訂鋌錠顁飣","ㄉㄨ":"嘟督醏闍","ㄉㄨˇ":"堵帾琽睹篤肚裻覩賭錖","ㄉㄨˊ":"儥凟匵嬻櫝殰毒瀆牘犢独獨瓄皾碡蝳螙蠧襩讀讟贕鑟韇韣韥騳髑黷","ㄉㄨˋ":"妒妬度斁杜歝殬渡秺簬荰蠹鍍靯","ㄉㄨㄛ":"哆多夛崜朵柁茤","ㄉㄨㄛˇ":"哚嚲垛埵挅挆朶痑袳趓躱躲軃鬌","ㄉㄨㄛˊ":"凙剟剫喥奪掇敓敚敠敪椯毲痥腏莌裰襗鐸鮵","ㄉㄨㄛˋ":"刴剁咄嚉垜墮墯嶞惰憜柮笜舵袉貀跺踱陊陏飿鵽","ㄉㄨㄟ":"堆嵟痽頧","ㄉㄨㄟˋ":"兊兌兑对対對憝憞懟濧濻瀩碓綐薱譈譵轛陮隊","ㄉㄨㄢ":"偳剬媏端耑褍鍴","ㄉㄨㄢˇ":"短","ㄉㄨㄢˋ":"塅断斷椴段毈煅瑖碫籪緞腶葮躖鍛","ㄉㄨㄣ":"墩墪弴惇撉撴敦犜礅蜳蹲鐓鐜驐","ㄉㄨㄣˇ":"盹躉","ㄉㄨㄣˋ":"伅噸囤坉崸庉扽沌潡炖燉盾腞逇遁遯鈍頓鶨","ㄉㄨㄥ":"倲冬咚埬娻崠崬昸東氡氭涷炵笗苳菄蝀鯟鶇鼕","ㄉㄨㄥˇ":"墥嬞懂箽董諌","ㄉㄨㄥˋ":"働凍动動峒恫戙挏棟洞胴霘駧","ㄊㄚ":"他佗塌她它溻牠祂禢趿鉇鉈靸","ㄊㄚˇ":"嗒塔墖榙","ㄊㄚˋ":"傝嚃崉搨撻榻橽毾沓涾漯澾濌狧獺眔羍誻譶踏蹋蹹躢达迏迖遝遢錔鎉鑉闒闟闥鞜鞳鮙鰨龖龘","ㄊㄜˋ":"忑忒慝特脦蚮螣蟘貣鋱","ㄊㄞ":"囼孡胎苔","ㄊㄞˊ":"儓台坮嬯抬擡旲枱檯炱炲秮籉臺菭薹跆邰颱駘鮐齝","ㄊㄞˋ":"冭呔太夳忲態曃汰泰溙燤肽舦酞鈦鉪","ㄊㄠ":"夵嫍弢慆掏搯槄涛滔瑫絛縚縧翢蜪詜謟韜飸饀饕","ㄊㄠˇ":"討","ㄊㄠˊ":"匋咷啕桃檮洮淘濤燾祹綯萄裪迯逃醄鋾錭陶鞀鞉駣騊鼗","ㄊㄠˋ":"套","ㄊㄡ":"偷偸婾媮鍮","ㄊㄡˇ":"妵紏蘣鈄黈","ㄊㄡˊ":"坄投牏酘頭","ㄊㄡˋ":"斢透","ㄊㄡ˙":"头","ㄊㄢ":"噒坍怹抩擹攤滩灘癱緂舑貪","ㄊㄢˇ":"嗿坦忐憳憻毡毯氊璮禫膻菼袒裧襢醓黮","ㄊㄢˊ":"倓嘾墰墵壇壜婒弹弾憛曇橝檀潭痰罈罎聅蕁藫蟫覃談譚貚郯醈醰錟鐔餤","ㄊㄢˋ":"嘆埮探歎湠炭碳羰舚賧","ㄊㄤ":"湯蝪蹚鏜鐋鞺鼞","ㄊㄤˇ":"倘偒儻帑惝戃曭淌爣矘耥躺鎲钂","ㄊㄤˊ":"傏唐啺坣堂塘憆搪摚棠榶樘橖溏漟煻瑭磄禟篖糃糖糛膅膛蓎薚螗螳赯踼鄌醣鎕闛隚餳餹饄鶶","ㄊㄤˋ":"摥燙趟","ㄊㄥˊ":"儯幐滕漛疼籐籘縢藤謄駦騰驣鰧","ㄊㄧ":"剔掦梯踢","ㄊㄧˇ":"体挮綈躰軆骵體","ㄊㄧˊ":"偍厗啼嗁堤崹惿提漽瑅睼碮禔禵稊緹罤荑蕛蝭謕趧蹄蹏遆醍鍗題騠鮷鯷鴺鵜鶗鶙鷈鷉","ㄊㄧˋ":"俶倜剃啻嚏嚔屉屜悌悐惕惖戻揥替歒殢涕籊薙裼褅趯逖逷銻鐟髢髰鬀鬄","ㄊㄧㄝ":"帖怗貼","ㄊㄧㄝˇ":"僣鉄鐵驖","ㄊㄧㄝˋ":"蛈飻","ㄊㄧㄠ":"佻庣恌挑旫祧聎趒鮡","ㄊㄧㄠˇ":"嬥宨晀窕","ㄊㄧㄠˊ":"岧岹條祒笤芀苕萔蜩調迢鋚鎥鞗髫鰷齠","ㄊㄧㄠˋ":"朓眺窱粜糶絩脁覜跳","ㄊㄧㄢ":"倎兲天婖屇沗添訮詽酟靝黇","ㄊㄧㄢˇ":"忝悿晪殄淟痶睓腆舔蚕覥賟餂","ㄊㄧㄢˊ":"塡填恬沺湉璳甛甜田畋盷磌窴胋菾闐鷏","ㄊㄧㄢˋ":"掭煔瑱蚦","ㄊㄧㄥ":"庁廰廳桯汀綎耓耵聴聼聽艼鞓","ㄊㄧㄥˇ":"侱侹圢挺梃涏烶珽町脡艇誔頲","ㄊㄧㄥˊ":"亭停婷嵉庭廷朾楟榳渟筳聤莛葕葶蜓蝏諪邒閮霆鼮","ㄊㄨ":"庩捸涋痜禿秃鵚","ㄊㄨˇ":"吐唋土圡芏釷","ㄊㄨˊ":"凃凸図圖圗堗塗宊屠峹嵞廜徒怢捈揬摕梌涂湥潳瑹瘏稌突筡腯荼葖蒤跿途酴鈯鍎阧馟駼鵌鶟鷋鷵鼵","ㄊㄨˋ":"兎兔堍菟迌鵵","ㄊㄨㄛ":"侂侻咃堶托扥拕拖挩捝杔汑沰涶矺脫脱託詑飥馲驝魠","ㄊㄨㄛˇ":"妥媠嫷庹撱楕橢鋖鰖鵎","ㄊㄨㄛˊ":"坨岮彵槖橐沱沲砣砤碢紽跎踻酡阤陀陁鞁馱駄駝駞驒鮀鴕鼉鼧","ㄊㄨㄛˋ":"唾拓柝毤毻籜蘀袥跅","ㄊㄨㄟ":"推煺蓷藬蘈","ㄊㄨㄟˇ":"俀脮腿蹆骽","ㄊㄨㄟˊ":"僓墤尵弚橔穨謉蹪隤頹頺頽魋","ㄊㄨㄟˋ":"娧蛻螁裞褃退駾","ㄊㄨㄢ":"湍煓猯貒","ㄊㄨㄢˊ":"剸団團慱摶槫檲漙糰鏄鷒鷻","ㄊㄨㄢˋ":"彖湪褖","ㄊㄨㄣ":"吞呑啍噋旽暾朜涒黗","ㄊㄨㄣˇ":"吨汆畽疃","ㄊㄨㄣˊ":"屯忳拵櫄臀臋芚豘豚踲軘霕飩魨","ㄊㄨㄣˋ":"褪","ㄊㄨㄥ":"囲樋熥狪痌蓪通","ㄊㄨㄥˇ":"垌姛捅桶筒筩統","ㄊㄨㄥˊ":"仝佟侗僮勭同哃峝庝彤晍曈朣桐橦氃浵潼烔燑爞犝獞眮瞳砼硐硧秱穜童粡絧罿膧艟茼蕫蚒詷迵酮鉖銅餇鮦鼨","ㄊㄨㄥˋ":"慟憅痛蘳衕","ㄋㄚˇ":"哪雫","ㄋㄚˊ":"拏拿挐誽","ㄋㄚˋ":"吶妠娜捺笝納肭蒳蜹衲訥豽軜那鈉靹魶","ㄋㄜˋ":"呐抐","ㄋㄜ˙":"呢","ㄋㄞˇ":"乃奶嬭尕廼氖氝疓艿迺釢","ㄋㄞˊ":"孻搱摨熋腉","ㄋㄞˋ":"倷奈柰渿耐萘螚褦錼鼐","ㄋㄟˇ":"腇餒鮾鯘","ㄋㄟˋ":"內内","ㄋㄠ":"孬峱","ㄋㄠˇ":"匘垴娚嫐恼悩惱瑙碯腦","ㄋㄠˊ":"呶夒嶩巎巙怓憹撓橈猱獶獿硇繷詉譊鐃","ㄋㄠˋ":"淖閙鬧","ㄋㄡˇ":"啂","ㄋㄡˊ":"獳羺譨","ㄋㄡˋ":"槈耨譳鎒鐞","ㄋㄢ":"囡","ㄋㄢˇ":"戁揇湳罱腩蝻赧","ㄋㄢˊ":"侽南喃奻暔枏柟楠男畘莮萳諵難","ㄋㄢˋ":"婻","ㄋㄣˋ":"嫩嫰腝","ㄋㄤˇ":"攮曩灢饢","ㄋㄤˊ":"乪囊搑欜","ㄋㄤˋ":"儾齉","ㄋㄤ˙":"囔","ㄋㄥˊ":"儜癑能薴","ㄋㄥˋ":"挊挵濘","ㄋㄧˇ":"伱伲你儗坭妳孴抳擬旎昵柅祢苨薿譺鉨鑈隬馜","ㄋㄧˊ":"倪埿堄妮婗尼屔怩拟棿泥淣狋狔猊秜臡蚭蜺觬貎跜輗郳鈮霓鯢麑齯","ㄋㄧˋ":"匿嫟嬺孨屰惄愵懝暱氼溺痆睨縌胒膩迡逆","ㄋㄧㄝ":"捏揑踗","ㄋㄧㄝˊ":"苶","ㄋㄧㄝˋ":"嘄嚙囓圼埝孼孽嵲巕帇惗敜枿櫱涅疌篞糱糵聶臬臲蘖蠥褹踂蹑躡鈢鉩錜鎳鑷钀闑隉顳鷍齧","ㄋㄧㄠˇ":"嫋嬝嬲茮蔦裊褭鳥","ㄋㄧㄠˋ":"尿脲","ㄋㄧㄡ":"妞","ㄋㄧㄡˇ":"忸扭杻沑炄狃紐莥鈕靵","ㄋㄧㄡˊ":"汼牛","ㄋㄧㄡˋ":"拗衂衄","ㄋㄧㄢˇ":"拈捻撚攆涊碾簐菍跈蹨躎輦輾","ㄋㄧㄢˊ":"哖姩年溓秊秥粘鯰黏","ㄋㄧㄢˋ":"卄唸廿念淰","ㄋㄧㄣˇ":"拰","ㄋㄧㄣˊ":"囜忹您","ㄋㄧㄤˊ":"娘嬢孃","ㄋㄧㄤˋ":"釀","ㄋㄧㄥˇ":"擰橣矃","ㄋㄧㄥˊ":"凝嚀嬣寍寧檸獰甯聹鑏鬡鸋","ㄋㄧㄥˋ":"佞寕寗寜","ㄋㄨˇ":"伮努弩砮","ㄋㄨˊ":"伖奴孥笯蒘駑","ㄋㄨˋ":"怒搙","ㄋㄨㄛˇ":"橠","ㄋㄨㄛˊ":"儺挪挼捼梛","ㄋㄨㄛˋ":"愞懦懧搦榒稬穤糑糥糯諾蹃逽鍩","ㄋㄨㄢˇ":"暖渜煊煖煗餪","ㄋㄨㄣˊ":"黁","ㄋㄨㄥˊ":"儂噥檂欁濃禯穠膿蕽襛農辳醲鬞齈","ㄋㄨㄥˋ":"弄","ㄋㄩˇ":"女籹釹","ㄋㄩˋ":"恧朒","ㄋㄩㄝˋ":"瘧硸虐謔","ㄌㄚ":"剌喇拉柆磖翋菈鞡","ㄌㄚˇ":"藞","ㄌㄚˊ":"揦旯邋","ㄌㄚˋ":"揧楋爉瓎瘌腊臘蝲蠟辢辣鑞鬎鯻鱲","ㄌㄚ˙":"啦","ㄌㄛ˙":"咯","ㄌㄜˋ":"仂勒叻哷垃埒埓忇扐捋樂氻泐玏皬砳礜竻簕肋艻阞韷鰳","ㄌㄜ˙":"了嘞","ㄌㄞˇ":"攋","ㄌㄞˊ":"來唻婡崍庲徠棶淶琜箂萊逨郲錸顂騋鯠鶆麳","ㄌㄞˋ":"倈娕来櫴瀨瀬癩睞籟藾襰賚賴頼鵣","ㄌㄟˇ":"傫儡儽厽垒壘樏櫐櫑欙洡灅瘣癗磊磥礌礧礨絫耒腂蕌蕾藟蘲蘽誄讄鑸頛鸓","ㄌㄟˊ":"壨嫘擂檑瓃畾縲纍纝罍羸虆蠝轠鐳鑘雷靁鼺","ㄌㄟˋ":"唳攂泪涙淚禷类累纇蘱酹銇錑頪類","ㄌㄠ":"哰嘮撈","ㄌㄠˇ":"佬咾恅栳橑狫老蛯銠鐒","ㄌㄠˊ":"勞嶗憥浶澇牢癆磱窂簩蟧轑醪顟","ㄌㄠˋ":"僗劳労嫪憦楽橯潦絡耮軂酪髝","ㄌㄡ":"摟","ㄌㄡˇ":"塿嶁甊簍","ㄌㄡˊ":"偻僂嘍婁廔楼樓漊熡瘻瞜耬艛蔞蝼螻謱軁遱鞻髏鷜","ㄌㄡˋ":"屚漏瘺鏤陋","ㄌㄢˇ":"壈嬾孄孏懶擥攬欖浨漤灠燣爦纜覧覽醂顲","ㄌㄢˊ":"儖厱啉囒婪嵐懢攔斕欄欗瀾灆灡瑯璼礛籃籣糷繿葻藍蘭襤襴襽譋讕躝鑭闌韊","ㄌㄢˋ":"乱僋嚂壏濫燗爁爛爤瓓釠钄","ㄌㄤ":"啷","ㄌㄤˇ":"塱峎悢朖朗朤烺硠誏閬","ㄌㄤˊ":"俍勆哴嫏崀廊桹榔樃欴狼琅稂筤羮艆莨蓈蜋螂踉躴郎郞鋃","ㄌㄤˋ":"埌浪蒗","ㄌㄥˇ":"冷","ㄌㄥˊ":"倰塄崚掕棱楞碐祾稜蓤蔆薐","ㄌㄥˋ":"佂怔愣踜","ㄌㄧˇ":"俚哩娌峛峢峲李欚浬澧理礼禮粴蠡裏裡豊邐醴里鋰鯉鱧","ㄌㄧˊ":"刕剓剺劙厘喱嚟嫠孋孷廲悡攡斄梨梩梸棃樆氂漓漦灕犁犂犛狸猍璃瓈盠睝穲篱籬粍縭罹艃荲菞蔾藜蘺蜊蟍蟸蠫褵謧貍邌醨釃釐鋫錅鏫鑗離騹驪鯬鱺鵹鸝麶黎黧","ㄌㄧˋ":"丽例俐傈儮儷凓利力励勵历厉厤厯厲吏唎嚦囇塛壢娳婯屴岦巁悧悷慄戾搮攊攦攭暦曆曞朸栗栛栵棙檪櫔櫟櫪欐歴歷沴沵浰涖溧濿瀝爄爏犡猁珕琍瑮瓅瓑瓥痢癘癧皪盭矖砅砬磿礪礫礰禲秝立笠筣篥粒粝糲綟苙茘荔莅莉蒞藶蚸蛠蜧蝷蠇蠣觻詈讈赲躒轢轣酈鉝隷隸靂靋鬁鬲鱱鱳鳨鴗鷅鷑麗麜齂","ㄌㄧㄚˇ":"倆","ㄌㄧㄝ":"咧","ㄌㄧㄝˇ":"忚","ㄌㄧㄝˋ":"儠冽列劣劽姴巤挒捩擸洌浖烈烮煭犣猎獵睙聗脟茢蛚蛶裂趔躐迾颲鬛鬣鮤鴷","ㄌㄧㄠ":"撩","ㄌㄧㄠˇ":"憭暸燎瞭蓼蟟鄝釕","ㄌㄧㄠˊ":"僚嘹嫽寥寮尞屪嵺嶚嶛廫憀摎敹漻獠璙療窷竂簝繚聊膋膫豂賿蹘遼鐐镽飂飉髎鷯","ㄌㄧㄠˋ":"尥廖撂料炓爒窲蟉","ㄌㄧㄡ":"溜澑蹓","ㄌㄧㄡˇ":"柳栁桺橮熮珋綹罶羀飹","ㄌㄧㄡˊ":"刘劉嚠媹嬼嵧巰懰旈旒榴沠流瀏琉瑠瑬璢畄留畱疁瘤癅硫磂綂蒥蓅藰裗遛鎏鎦鏐鐂飀駠駵騮驑鰡鶹鷎麍","ㄌㄧㄡˋ":"六坴塯廇翏陸雡霤餾鬸鷚","ㄌㄧㄡ˙":"橊","ㄌㄧㄢˇ":"摙羷膦臉鄻醶","ㄌㄧㄢˊ":"亷劆匲匳嗹奩奱嫾嬚帘廉慩憐槤櫣漣濂濓熑燫璉磏簾籢縺翴聨聫聮聯臁蓮薕蘞螊蠊褳覝謰譧蹥轋連鎌鏀鐮鬑鰱","ㄌㄧㄢˋ":"僆堜媡恋戀攣斂楝歛殮湅澰瀲煉瑓稴練纞萰薟蘝襝錬鍊鏈鰊","ㄌㄧㄣˇ":"亃凛凜廩廪懍撛榃檁澟癛綝菻","ㄌㄧㄣˊ":"僯厸吅壣崊嶙惏斴晽暽杮林枾淋潾瀶燐獜玪琳璘甐疄痳瞵碄磷箖粦粼繗罧翷臨蹸躙轔轥遴鄰鏻隣霖驎鱗麐麟","ㄌㄧㄣˋ":"吝恡悋橉焛藺賃躪閵","ㄌㄧㄤˇ":"俩兩啢掚緉脼蜽裲魉魎","ㄌㄧㄤˊ":"墚梁椋槺樑涼粮粱糧綡良輬量駺","ㄌㄧㄤˋ":"両两亮凉喨晾湸諒輛","ㄌㄧㄥ":"拎","ㄌㄧㄥˇ":"嶺彾袊阾領","ㄌㄧㄥˊ":"伶凌刢呤囹坽堎夌姈婈孁岭岺怜昤朎柃櫺欞泠淩澪灵燯爧狑玲琌瓴皊睖砱秢竛笭紷綾羚翎聆舲苓菱蕶蘦蛉衑裬詅跉軨輘酃醽鈴錂閝陵零霊霗霛霝靈駖魿鯪鴒鹷麢齡龗","ㄌㄧㄥˋ":"令另炩","ㄌㄨ":"嚕氌","ㄌㄨˇ":"塷擄擼樐櫓滷瀂磠艣艪蓾虜鐪鑥魯鹵","ㄌㄨˊ":"嚧壚庐廬攎櫨瀘炉爐獹玈瓐皶盧矑籚纑罏臚艫芦蘆蠦轤鑪顱髗魲鱸鸕黸","ㄌㄨˋ":"侓僇剹勎勠圥垏塶娽峍廘彔录戮摝椂樚氯淕淥渌漉潞熝琭璐甪盝睩硉碌磟祿禄稑穋箓簏簵簶籙粶膔菉蔍蕗虂螰觮賂趢路踛蹗輅轆逯醁錄録錴鏕鏴露騄騼鯥鴼鵦鵱鷺鹿麓龣","ㄌㄨㄛ":"囉","ㄌㄨㄛˇ":"倮曪瘰砢臝蓏蠃裸躶鎯","ㄌㄨㄛˊ":"儸剆摞攞欏玀籮羅蔂蘿螺覶覼逻邏鏍鑼頱饠騾驘鸁","ㄌㄨㄛˋ":"嗠峈洛洜濼烙犖珞硌笿纙落袼雒駱鮥鵅","ㄌㄨㄢˇ":"卵","ㄌㄨㄢˊ":"圝圞孌孿峦巒曫栾欒滦灤癵羉臠銮鑾鸞","ㄌㄨㄢˋ":"亂灓薍","ㄌㄨㄣ":"掄","ㄌㄨㄣˇ":"稐耣","ㄌㄨㄣˊ":"侖倫圇埨婨崘崙惀棆淪綸腀菕蜦踚輪錀陯鯩","ㄌㄨㄣˋ":"溣碖論","ㄌㄨㄥˇ":"壟攏竉籠隴","ㄌㄨㄥˊ":"儱嚨壠屸嶐巃巄曨朧櫳湰滝漋瀧爖瓏癃矓礱礲窿竜篭聾蘢蠪蠬襱豅躘鏧鑨隆霳靇驡鸗龍龒龓","ㄌㄨㄥˋ":"咔哢徿梇硦衖贚","ㄌㄩˇ":"侣侶儢吕呂娄寽屡屢履挔捛旅梠祣稆穭絽縷膂膐褛褸郘鋁鋶","ㄌㄩˊ":"慺曥櫚氀膢藘閭馿驢","ㄌㄩˋ":"勴嵂律慮櫖濾爈率箻綠緑膟葎鑢","ㄌㄩㄝˋ":"剠掠擽略畧鋝鋢","ㄌㄩㄢˇ":"脔","ㄌㄩㄢˊ":"孪挛癴虊","ㄍㄚ":"嘎戞旮","ㄍㄚˇ":"玍","ㄍㄚˊ":"噶軋釓錷","ㄍㄚˋ":"尬魀","ㄍㄚ˙":"価","ㄍㄜ":"割哥戈戓戨擱歌渮滒牁牫牱疙肐胳菏蠽謌鎶鴚鴿麧","ㄍㄜˇ":"哿擖笴舸葛騔魺齃","ㄍㄜˊ":"佮匌呄嗝塥愅挌搿敆敋格槅獦膈臈臵茖蛒蛤裓觡諽輵轕郃鎘閣閤隔鞟韐韚骼鬴鮯鰪鶷","ㄍㄜˋ":"個各狢箇虼貈鉻","ㄍㄜ˙":"个亇","ㄍㄞ":"侅喈垓姟峐晐炌畡祴絯胲荄該豥賅賌郂陔隑鶛","ㄍㄞˇ":"忋改絠","ㄍㄞˋ":"丐乢匄廅戤摡概溉漑瓂盖葢蓋鈣","ㄍㄟˇ":"給","ㄍㄠ":"嗃嘷噑墧暤暭曍桕槔槹橰櫜滜獆獋獔皋皐皡皥睪睾篙糕羔膏臯韟餻髇高髙髜鰝鷱鼛","ㄍㄠˇ":"嚆夰搞撹暠杲槀槁檺稁稾稿筶縞菒藁藳鎬","ㄍㄠˋ":"叝告煰祮祰禞誥郜鋯","ㄍㄡ":"勾构枸沟泃溝篝簼緱耩芶褠鈎鉤鞲韝","ㄍㄡˇ":"岣狗笱耇苟茍茩蚼豿","ㄍㄡˋ":"傋冓唦坸垢够夠姤媾彀搆撀構煹玽瞉覯訽詬購逅遘雊","ㄍㄢ":"乹乾亁凲咁坩尶尷嵅干忓攼杆柑泔玕甘疳矸竿筸粓肝芉苷虷蜬迀酐魐鳱","ㄍㄢˇ":"仠噉感擀敢桿橄澉皯盰秆稈簳譀豃赶趕饏鱤","ㄍㄢˋ":"倝凎幹旰榦檊涻淦灨紺螒衦詌贑贛骭鶾","ㄍㄣ":"根跟","ㄍㄣˇ":"艮","ㄍㄣˊ":"哏","ㄍㄣˋ":"亙茛","ㄍㄤ":"剛堈堽娂岡崗扛掆杠棡犅玜疘碙笐綱繮缸罁罡肛釭鋼鎠","ㄍㄤˇ":"奋港","ㄍㄤˋ":"戅戇槓焵","ㄍㄥ":"刯庚揯浭畊秔稉粳絚緪羹耕菮賡鶊","ㄍㄥˇ":"哽埂峺挭梗綆耿莄郠骾鯁","ㄍㄥˋ":"亘堩更","ㄍㄨ":"估呱咕唂夃姑嫴孤柧橭沽泒痼磆箍箛罛苽菇菰蛄觚軱轂辜酤鈲鈷鮕鴣","ㄍㄨˇ":"古唃尳愲扢杚榖榾汩淈淿濲瀔瀫牯狜皷盬瞽穀糓縎罟羖股臌蓇薣蛊蛌蠱詁谷顝餶骨鵠鶻鼓鼔鼜","ㄍㄨˋ":"僱凅吿固堌崓崮怘故梏棝牿祻稒錮雇顧鯝鳸","ㄍㄨㄚ":"刮劀匃懖括栝桰歄瓜瘑筈緺聒胍腡膼葀蝸諣趏适颳騧鴰","ㄍㄨㄚˇ":"冎剮寡","ㄍㄨㄚˋ":"卦坬挂掛絓罣罫袿褂詿髺","ㄍㄨㄛ":"嘓埻堝墎崞濄蟈郭鈛鍋鞷","ㄍㄨㄛˇ":"惈果椁楇槨淉猓粿綶菓蜾裹輠錁鐹","ㄍㄨㄛˊ":"囯囶囻国圀國幗慖摑漍簂聝腘膕虢讗馘","ㄍㄨㄛˋ":"過","ㄍㄨㄛ˙":"过","ㄍㄨㄞ":"乖","ㄍㄨㄞˇ":"拐枴柺箉","ㄍㄨㄞˋ":"圣夬廥怪恠旝癐","ㄍㄨㄟ":"傀圭媯嫢帰归摫槣槻槼歸溈珪瑰璝瓌皈硅窐筀胿膭蓕蘬規邽郌銈閨鬹鮭龜","ㄍㄨㄟˇ":"佹匭厬垝姽宄庪廆恑攱晷氿溾癸祪簋藱蛫蟡觤詭軌陒騩鬼","ㄍㄨㄟˋ":"刏劌匱嘳圚嶡攰昋暩柜桂檜櫃溎炔襘貴跪鐀鱖","ㄍㄨㄢ":"倌官棺毌瘝癏矜窤莞萖蒄観觀輨関闗關鰥鱞","ㄍㄨㄢˇ":"嵈琯痯筦管脘舘錧館","ㄍㄨㄢˋ":"丱冠卝悹悺慣摜樌泴涫潅灌爟瓘盥矔祼罆罐貫遦鏆鑵雚鱹鸛","ㄍㄨㄣˇ":"丨掍滚滾緄蓘蔉衮袞輥鮌鯀","ㄍㄨㄣˋ":"棍璭睴謴","ㄍㄨㄤ":"僙光垙姯桄洸灮炗炚烡珖胱茪輄銧黆","ㄍㄨㄤˇ":"嚝広廣爌獷穬","ㄍㄨㄤˋ":"矌臩逛","ㄍㄨㄥ":"侊供公功匑匔咣塨宫宮工幊弓恭愩攻昮杛碽篢糼糿肱舼蚣觥觵躬躳髸龏龔","ㄍㄨㄥˇ":"巩廾拱拲栱汞珙礦蛬銾鞏","ㄍㄨㄥˋ":"共嗊摃羾貢","ㄎㄚ":"咖鉲","ㄎㄚˇ":"佧卡拤","ㄎㄚˋ":"髂","ㄎㄜ":"刻峇嵑嵙柯棵樖犐珂瞌磕礚科稞窠簻胢苛萪薖蚵蝌軻鈳顆","ㄎㄜˇ":"可坷堁岢嶱敤渴炣閜","ㄎㄜˊ":"咳揢殼","ㄎㄜˋ":"克剋勀勊厒喀嗑娔客尅恪愙搕榼氪溘碦礊緙衉課醘騍髁","ㄎㄞ":"奒揩痎開","ㄎㄞˇ":"凱剴塏嵦愷慨暟楷蒈豈輆鍇鎧闓颽","ㄎㄞˋ":"勓壒幆忾愒愾槩槪欬烗","ㄎㄠ":"尻嵪髛","ㄎㄠˇ":"丂拷攷栲洘烤考薧","ㄎㄠˋ":"犒銬靠鮳鯌","ㄎㄡ":"剾彄摳芤袧鏂","ㄎㄡˇ":"劶口","ㄎㄡˋ":"伛佝冦叩宼寇怐扣敂滱窛筘簆蔲蔻釦鷇","ㄎㄢ":"刊刋勘堪嵁戡栞龕","ㄎㄢˇ":"侃偘凵坎埳塪崁嵌惂檻欿歁歞砍竷莰輡轗闞顑","ㄎㄢˋ":"墈看瞰矙磡衎","ㄎㄣˇ":"啃墾恳懇肯豤貇錹齦","ㄎㄣˋ":"掯硍裉","ㄎㄤ":"嫝嵻康忼慷漮穅粇糠躿鏮鱇","ㄎㄤˋ":"亢伉匟抗炕犺砊邟鈧閌","ㄎㄥ":"劥吭囥坑妔娙挳揁摼牼硜硻銵鍞鏗阬","ㄎㄥˇ":"肎","ㄎㄨ":"刳哭圐堀崫挎枯桍窟笟胐跍軲郀骷鮬","ㄎㄨˇ":"楛苦","ㄎㄨˋ":"俈嚳庫焅瘔矻秙絝袴褲趶酷","ㄎㄨㄚ":"侉叧咵夸姱恗晇舿荂誇","ㄎㄨㄚˇ":"垮銙","ㄎㄨㄚˋ":"胯跨骻","ㄎㄨㄛˇ":"擃","ㄎㄨㄛˋ":"姡廓拡挄擴漷濶籗蛞闊霩鞹頢","ㄎㄨㄞ":"咼喎擓","ㄎㄨㄞˇ":"蒯","ㄎㄨㄞˋ":"会儈凷劊块塊巜快欳澮獪筷膾鄶駃鬠鱠","ㄎㄨㄟ":"刲巋悝盔窺聧茥藈虧蝰鍷闚","ㄎㄨㄟˇ":"尯峞煃猤跬蹞頍","ㄎㄨㄟˊ":"夔奎戣揆晆暌楏楑櫆湀犪睽葵虁躨逵鄈鍨頯馗騤魁","ㄎㄨㄟˋ":"喟媿愧憒撌槶樻潰瞶硊簀簣籄糩聭聵蔮蕢鑎餽饋","ㄎㄨㄢ":"寛寬臗髖","ㄎㄨㄢˇ":"梡欵款歀窽窾","ㄎㄨㄣ":"倱坤堃崐崑惃昆晜焜猑琨瑻菎蜫褌醌錕騉髠髡髨鯤","ㄎㄨㄣˇ":"壼悃捆梱硱祵稇稛綑裍閫閸齫","ㄎㄨㄣˋ":"困涃睏碅","ㄎㄨㄤ":"劻匡匩哐恇框洭硄筐誆軭邼","ㄎㄨㄤˇ":"俇儣懬","ㄎㄨㄤˊ":"仼抂狂誑軖鵟","ㄎㄨㄤˋ":"兤况壙彉懭曠況眖眶絖纊貺鄺鋛鑛黋","ㄎㄨㄥ":"倥埪崆悾涳硿空箜錓鵼","ㄎㄨㄥˇ":"孔恐","ㄎㄨㄥˋ":"控羫鞚","ㄏㄚ":"哈鉿","ㄏㄚˊ":"鰕","ㄏㄜ":"呵喝嗬峆抲訶","ㄏㄜˊ":"何劾合哬啝圔姀曷柇核楁毼河涸渇滆澕熆盇盉盍盒礉禾篕紇翮耠荷萂蒚蝎螛褐覈訸詥趷釛鉌閡闔鞨鶡鶮齕龢","ㄏㄜˋ":"佫吓咊垎惒暍焃煂熇燺爀猲癋碋翯蠚袔賀赫郝鶴","ㄏㄞ":"咍嗨","ㄏㄞˇ":"海烸酼醢","ㄏㄞˊ":"孩鞵頦骸","ㄏㄞˋ":"亥害氦餀饚駭","ㄏㄟ":"嘿潶黑","ㄏㄟˇ":"黒","ㄏㄠ":"蒿薅","ㄏㄠˇ":"好","ㄏㄠˊ":"儫勂嗥嚎壕椃毫濠籇蠔諕譹豪鸖","ㄏㄠˋ":"侴傐号哠峼恏悎昊昦晧浩淏滈澔瀥灝皓皜皞秏耗聕薃號鄗顥","ㄏㄡ":"齁","ㄏㄡˇ":"吼呍犼","ㄏㄡˊ":"侯喉帿猴瘊矦篌糇翭葔銗鍭餱骺鯸","ㄏㄡˋ":"候厚后垕堠後洉睺缿豞郈鄇鮜鱟","ㄏㄢ":"佄唅嫨憨甝蚶谽酣頇馠魽鼾","ㄏㄢˇ":"厂喊欦浫罕蔊鬫","ㄏㄢˊ":"函凾含圅娢寒崡晗梒汗汵涵焓琀邗邯鋡韓","ㄏㄢˋ":"傼和哻娨屽悍憾扞捍撼攌旱晘晥暵浛涆淊漢澏瀚焊熯犴猂皔睅睻翰莟菡蘫蛿蜭豻貋釬銲鋎閈雗頜頷顄馯駻","ㄏㄣˇ":"很狠詪","ㄏㄣˊ":"拫痕鞎","ㄏㄣˋ":"恨","ㄏㄤ":"夯","ㄏㄤˊ":"斻杭桁沆筕肮航苀蚢貥迒雽頏魧","ㄏㄥ":"亨哼悙脝諻","ㄏㄥˊ":"佷姮恆恒揘楻橫珩蘅衡誙鑅鴴","ㄏㄥˋ":"撔横澋絎","ㄏㄨ":"乎匢吰呼嘑垀寣峘幠忽惚戏戯戱昒曶欻歑泘淴滹烀烼猢膴苸虍虖謼軤鍃鏬雐","ㄏㄨˇ":"唬汻滸琥竾筂萀虎虝","ㄏㄨˊ":"喖囫壷壺媩弧抇搰斛楜槲湖焀狐瑚瓳箶糊絗縠胡葫蔛蝴螜衚觳醐鍸隺頶餬鬍魱鰗鶘鶦","ㄏㄨˋ":"互冱冴嘝婟嫭嫮岵帍怙戶户戸戽扈摢昈枑槴沍沪滬熩瓠祜笏簄綔耯芐蔰謢護豰鄠韄頀鱯","ㄏㄨㄚ":"嘩花芲錵鷨","ㄏㄨㄚˊ":"划崋搳敌曅曗滑爗猾秳華螖譁豁釫鏵驊","ㄏㄨㄚˋ":"劃化婳嫿嬅摦杹槬樺澅画畫畵繣舙蕐觟話黊","ㄏㄨㄛˇ":"伙夥火灬邩鈥","ㄏㄨㄛˊ":"佸活萿","ㄏㄨㄛˋ":"俰剨劐咟嗀嚄嚿壑奯彠惑或捇掝擭攉旤曤檴沎湱濩瀖獲瓁癨眓矆矐矱砉礭禍穫窢臒臛艧蒦藿蠖謋貨鑊閄雘霍靃騞鸌","ㄏㄨㄞˊ":"佪徊怀懐懷槐櫰淮瀤耲获蘹褢褱踝","ㄏㄨㄞˋ":"咶壊壞蘾諙","ㄏㄨㄟ":"咴噅噕婎媈幑徽恢拻揮撝暉洃瀈灰灳烣煇睳禈翬裩褘詼豗輝隓隳顪鰴麾","ㄏㄨㄟˇ":"悔檓毀毁毇泋烠燬虫虺誨譭賄","ㄏㄨㄟˊ":"冋囘回囬廻廽恛洄痐茴蚘蛔蛕蜖迴逥鮰","ㄏㄨㄟˋ":"僡儶匯卉喙嘒噦噲嚖嬇寭彗彙彚恚恵惠慧憓懳晦暳會槥橞櫘殨湏滙潓濊燴獩璯瞺禬穢篲絵繐繢繪翽芔蔧蕙薈蟪詯詴諱譓譮譿鏸鐬闠靧鞼饖","ㄏㄨㄢ":"嚾懽欢歓歡犿獾虇覌讙貛酄驩鴅鵍","ㄏㄨㄢˇ":"浣澣皖睆緩輐","ㄏㄨㄢˊ":"噮圜嬛寏寰懁捖桓洹澴狟环環瓛糫絙繯羦肒荁萈萑豲貆還鍰鐶闤雈鬟","ㄏㄨㄢˋ":"喚喛圂垸奐宦幻患愌換擐梙槵渙漶烉煥瑍瘓瞣藧觨豢轘逭鯇","ㄏㄨㄣ":"婚惛惽昏昬棔殙涽睧睯葷閽","ㄏㄨㄣˇ":"混睔","ㄏㄨㄣˊ":"堚忶棞楎渾琿繉顐餛魂鼲","ㄏㄨㄣˋ":"俒慁溷焝諢","ㄏㄨㄤ":"塃巟慌肓荒衁","ㄏㄨㄤˇ":"奛宺幌怳恍晃榥滉熀皝皩詤謊鎤","ㄏㄨㄤˊ":"偟凰喤堭墴媓崲彍徨惶撗湟潢煌熿獚瑝璜癀皇磺穔篁簧艎葟蝗蟥趪遑鍠鐄隍韹餭騜鰉鱑鷬黃黄","ㄏㄨㄤˋ":"岲愰晄曂櫎軦","ㄏㄨㄥ":"叿吽哄哅揈渹烘焢薨訇谾輷轟鍧魟","ㄏㄨㄥˇ":"晎","ㄏㄨㄥˊ":"仜垬妅宏宖嵤弘彋汯泓洪浤渱潂灴玒瓨硡竑竤篊粠紅紘紭綋翃翝耾苰葒葓虹触訌谹谼鈜鋐閎霟鞃鴻黌","ㄏㄨㄥˋ":"澒蕻鍙閧鬨","ㄐㄧ":"丌乩僟几剞勣卟咭唧嗘嘰基姬尐屐嵆嵇机枅棊樍機檱櫀櫅毄激濝犄璣畸畿癪磯禨稘稽積竒笄筓箕簊績羇羈耭肌虀虮蛣覉覊觭諅譏賫賷跡蹟躋躸迹鐖鑇鑙隮雞霙鞿韲飢饑魕鳮鷄鸄齎齏","ㄐㄧˇ":"丮妀嵴己幾庋戟掎撠擠泲濟犱穖脊蟣踦魢鳬麂","ㄐㄧˊ":"亟亼伋佶偮卙即及吉咠唶喞圾垐堲塉墼姞嫉寂岌嶯庴彶忣急愱戢揤撃擊极棘楖楫極槉橶檝殛汲洁淁湒漃潗濈狤疾瘠瘷秸稭笈箿籍級耤脨膌艥芨莋蒺蓻蕀蕺蝍螏衱襋觙趌踖蹐躤輯轚郆鈒銡鍓鏶集雦雧霵革鞊鰿鴶鶺","ㄐㄧˋ":"伎偈兾冀刉剤劑卽厩嚌坖垍塈妓季寄峑廏廐彐彑忌悸惎懻技旡既旣暨曁梞檕檵櫭洎済漈瀱璾痵瘈癠皍瞡祭禝稩稷穄穊穧紀紒継繫繼罽聻臮艩芰葪蔇薊薺蘎蘮蘻裚襀覬計記誋跽際霽驥髻魝鮆鯚鯯鯽鰶鱀鱭鵋齌","ㄐㄧㄚ":"伽佳傢加嘉家幏拁擮枷毠泇犌猳珈痂笳耞腵茄葭袈豭貑跏迦鉫鎵鴐麚","ㄐㄧㄚˇ":"假嘏婽岬徦斚斝椵榎檟玾甲疨瘕胛舺賈赮鉀騢","ㄐㄧㄚˊ":"唊圿埉夾忦恝戛扴梜浃浹硈筴莢蛺袷裌跲郟鋏鞂鞈頰餄鵊","ㄐㄧㄚˋ":"价價嫁架榢稼駕","ㄐㄧㄝ":"偕啑嗟堦媘嫅幯接掲揭擑椄湝煯癤皆脻菨薢蝔街階","ㄐㄧㄝˇ":"姉姊姐媎檞毑繲解飷","ㄐㄧㄝˊ":"倢偼傑刦刧刼劫劼卩卪厇婕媫孑岊崨嵥嶻巀截拮捷擳擷昅杰栨桀桔楬楶榤櫛洯滐潔瀄犵睫碣礍竭節結絜緁緳羯莭蓵蜐蠘蠞袺訐詰誱踕迼鉣鍻鐑頡鮚","ㄐㄧㄝˋ":"丯介借吤堺屆届岕庎徣悈戒械楐犗玠琾界畍疥砎芥藉蚧褯觧誡諎魪","ㄐㄧㄠ":"乔交僬姣嫶嬌嶕嶣徼憍憿敎敫晈椒澆焦燋癄礁穚胶膠膲艽茭蕉虠蛟蟭詨誟譥跤郊鐎顦驕鮫鱎鵁鷦鷮齩","ㄐㄧㄠˇ":"佼僥儌剿劋勦噭孂捁摷撟攪暞曒湬漅灚烄煍狡璬皎皦矯筊絞繳腳臫蟜角譑賋蹻鉸餃","ㄐㄧㄠˊ":"嚼","ㄐㄧㄠˋ":"叫叽呌嘦嶠挍教斍斠校滘漖潐灂珓皭窌窖覐覚訆譤較轎醮釂","ㄐㄧㄡ":"丩勼啾揂揪揫朻樛湫牞糺糾芁萛蝤觓轇鬏鬮鳩","ㄐㄧㄡˇ":"久乆九乣奺灸熫玖紤舏赳酒镹韭韮","ㄐㄧㄡˋ":"倃僦匓匛匶咎媨就廄慦捄救旧柩柾疚究粙臼舅舊鯦鷲麔齨","ㄐㄧㄢ":"傔兼冿囏堅奸姦姧尖幵廌惤戔揃搛椷槏櫼殲浅湔濺煎熞熸牋犍猏監睷碊礷箋籛緘縑肩艱菅菺葌蒹蕑虃譼豜豣鈃銒鋻鍳鑯間靬鞬韀韉飦馢馦騝鬋鰔鰜鰹鳽鵳鶼麉黬鼸","ㄐㄧㄢˇ":"僉儉减剪噞囝堿寋弿戩挸揀撿攓暕柬梘検檢減湕瀽瑐瞼碱筧簡絸繭翦藆蠒襺詃謇謭譾趼蹇鐱鹻鹼","ㄐㄧㄢˋ":"件侟俴倹健僭剣劍劎劒劔建徤擶旔栫楗榗毽洊漸澗瀳牮珔瞯瞷礀箭粯糋糮繝腱臶艦荐蔪薦螹襉見諓諫賤趝踐踺轞鍵鐗鐧鑑鑒鑬鑳餞鰎","ㄐㄧㄣ":"今兓埐嶜巾惍斤津濅珒瑧矝祲禁筋紟荕菳衿襟觔金鬿鵭黅","ㄐㄧㄣˇ":"僅儘卺嚍堇墐巹慬槿殣漌瑾緊菫覲謹錦饉","ㄐㄧㄣˋ":"伒僸凚劤勁厪唫噤妗嫤嬧寖尽廑戬搢晉晋歏浸溍濜燼瑨璡璶瘽盡縉肵蓳藎賮贐近進靳齽","ㄐㄧㄤ":"僵壃姜將摪橿殭江漿畕畺疅疆礓翞茳葁薑螿豇韁","ㄐㄧㄤˇ":"奨奬槳獎膙蔣講顜","ㄐㄧㄤˋ":"匞匠嵹弜弶彊摾洚犟糨絳袶謽醬降","ㄐㄧㄥ":"京亰仱兢坕婛巠惊旌旍晶涇猄睛箐精経經聙腈茎荆荊莖菁葏薓驚鯨鵛鶁鶄鹶麖麠鼱","ㄐㄧㄥˇ":"井儆剄憬憼景暻汬燛璄璟璥穽肼蟼警阱頚頸","ㄐㄧㄥˋ":"俓倞傹净凈凊境妌婧弳径徑擏敬曔桱梷檠浄淨滰瀞獍痙竟竧竫競竸脛葝誩踁逕鏡靖静靚靜","ㄐㄩ":"倶凥娵婮居崌抅拘据揟斪椐沮涺狙琚疽痀眗罝腒苴菹葅蛆蜛裾趄踙輋鋸雎駒鮈鴡鶋","ㄐㄩˇ":"咀弆挙擧椇榘櫸矩竘筥籧聥舉莒蒟蝺袓跙踽齟","ㄐㄩˊ":"侷匊婅局巈挶掬梮椈橘毩毱泦淗焗犑狊箤粷菊蘜諊趜跼踘蹫躹輂郹鋦陱鞠鞫駶驧鴂鴃鵙鵴鶪鼳","ㄐㄩˋ":"佢俱倨具冣剧劇勮句嚯坥埧埾壉姖寠屨岠巨怇怚惧愳懼拒拠據昛檋歫洰澽炬焣犋瞿秬窶簴粔絇耈耉耟聚苣虡蚷詎貗距踞躆遽邭鄓醵鉅鐻颶駏鮔","ㄐㄩㄝ":"噘撅","ㄐㄩㄝˇ":"袦蹶","ㄐㄩㄝˊ":"亅倔傕僪决刔劂勪厥叏噱妜孒孓屩屫崛弡彏憠憰戄抉挗捔掘撧攫桷橛橜欔欮殌氒決潏焆焳熦爑爝爴爵獗玃玦玨珏瑴疦瘚矍矡砄穱絕絶脚臄芵蕝蕨蚗蟨蟩蠼覺觖觼訣譎谻貜赽趹踋蹷躩逫鈌鐍鐝钁鞽鱊鱥鷢","ㄐㄩㄢ":"剶勬姢娟捐朘涓瓹脧蠲裐鎸鐫駽鵑","ㄐㄩㄢˇ":"卷埍埢奆捲臇菤","ㄐㄩㄢˋ":"倦劵巻帣悁慻桊淃狷獧眷睊睠絹罥羂腃鄄錈雋韏飬餋鬳","ㄐㄩㄣ":"亀君囷均帬攈攟桾汮皸皹莙蚐袀裠覠軍鈞銁銞頵鮶鵘鵾麇麏麕","ㄐㄩㄣˇ":"窘蜠","ㄐㄩㄣˋ":"侰俊呁埈夋寯峻懏捃晙浚濬焌珺畯睃竣箘箟菌葰蔨蕈觹觽郡陖隽餕駿鵔","ㄐㄩㄥ":"冂坰垧埛扃駉駫","ㄐㄩㄥˇ":"僒冏囧幜泂炅炛炯烱煚煛熲皛絅綗蘏褧迥逈顈","ㄐㄩㄥˋ":"澃","ㄑㄧ":"七倛僛凄妻娸徛悊悽慼慽戚攲敧朞柒栖桼棲榿欺沏淒漆磎磩紪緀萋諆谿郪霋魌鶈鸂","ㄑㄧˇ":"乞启呇唘啓啔啟婍屺晵杞棨玘盀綮綺芑芞裿諬起邔闙","ㄑㄧˊ":"亓亝俟其剘唭圻埼奇岐岓崎帺愭懠掑斉斊旂旗期棋歧淇猉玂琦琪璂畦碁碕祁祇祈祺禥竢粸綥綦綨翗耆臍芪萁萕藄蘄蚑蚔蚚蜝蜞蠐衹褀跂踑軝鄿釮錡錤頎騎騏鬐鬾鮨鯕鰭鵸鶀麒麡齊齐","ㄑㄧˋ":"企呚呮噐器嚻夡契弃忔憩暣栔棄欫气氣汔汽泣洓湆湇炁焏甈盵矵砌硆磜磧礘緝葺蟿訖諿迄鏚","ㄑㄧㄚ":"掐葜","ㄑㄧㄚˇ":"跒酠","ㄑㄧㄚˋ":"圶帢恰愘殎洽","ㄑㄧㄝ":"切聺","ㄑㄧㄝˇ":"且","ㄑㄧㄝˊ":"癿","ㄑㄧㄝˋ":"匧唼妾帹怯悏愜挈朅穕窃竊笡篋藒蛪踥鍥鯜","ㄑㄧㄠ":"塙墝墽幧庨撬敲橇磽繑趬蹺郻鄡鍬鏒鐰頝骹","ㄑㄧㄠˇ":"巧悄愀釥鵲","ㄑㄧㄠˊ":"僑劁喬嘺憔敿槗樵橋燆瞧礄簥翹蕎藮譙趫鐈","ㄑㄧㄠˋ":"俏僺峭帩撽竅誚躈陗鞘鞩韒髚","ㄑㄧㄡ":"丘丠偢噍坵媝恘楸矁秋篍緧萩蓲蚯蝵蟗蠤趥邱鍫鞦鞧鰍鶖龝","ㄑㄧㄡˇ":"搝糗","ㄑㄧㄡˊ":"俅厹叴唒囚崷扏朹梂殏毬求汓泅浗渞湭煪犰玐球璆皳盚紌絿肍脙苬莍虬虯蛷裘觩訄訅賕輏逎逑遒酋醔釚銶鮂鯄鰌鰽鼽","ㄑㄧㄢ":"仟僊千嗛圱圲奷婜孯岍忏愆慳扦拪掔搴撁攐攑杄檶櫏汘汧瀐瀸牽簽籖籤粁縴羥艌芊茾蚈褰褼覵諐謙谸迁遷鉛阡韆顅顩騫鬜鵮","ㄑㄧㄢˇ":"嵰撖淺繾蜸譴遣","ㄑㄧㄢˊ":"偂前墘姏媊岒忴扲拑掮揵撍榩橬歬漧潛潜濳灊燂箝羬葥虔蚙軡鈐鉗銭錢騚鰬鳹黔黚","ㄑㄧㄢˋ":"倩儙塹壍嬱悓慊棈槧欠歉皘篟綪肷芡茜蒨蔳輤","ㄑㄧㄣ":"亲侵儬唚媇寴嶔搇欽澵瀙綅衾親誛鋟駸鮼","ㄑㄧㄣˇ":"坅寑寝寢昑曋螼赾顉","ㄑㄧㄣˊ":"勤嗪噙嫀庈懃懄捦擒斳檎澿珡琴琹禽秦耹肣芩芹菦螓蠄鈙雂靲","ㄑㄧㄣˋ":"吢吣嚫抋撳沁菣","ㄑㄧㄤ":"唴嗆将嶈斨椌槍溬牄猐瑲矼篬羌羗腔蜣謒蹌蹡錆鎗鏘鏹","ㄑㄧㄤˇ":"傸勥墏强搶磢繈襁","ㄑㄧㄤˊ":"墻嬙廧強戕檣漒牆糡繦艢蔃薔蘠","ㄑㄧㄤˋ":"熗羻","ㄑㄧㄥ":"傾卿圊婙寈氫氰淸清烴狅蜻軽輕郬靑青頃鯖","ㄑㄧㄥˇ":"廎檾苘請","ㄑㄧㄥˊ":"勍啨夝情擎晴暒樈殑甠黥","ㄑㄧㄥˋ":"慶掅汫漀濪碃磬罄罊謦鑋靘","ㄑㄩ":"伹区區呿唿啒屈岨岴嶇憈抾敺曲殴砠祛筁紶胠蛐袪詘趋趨躯軀镼阹駆駈驅髷魼鰸鱋鶌","ㄑㄩˇ":"取娶浀竬詓跔齲","ㄑㄩˊ":"劬匷忂懅戵朐欋氍淭渠灈璖璩癯磲翑翵胊臞菃葋蕖蘧螶蟝蠷衢豦躣軥鑺鴝鸜麯麴鼩","ㄑㄩˋ":"佉刞厷厺去湨覰覷覻趣閴闃麮黢鼁","ㄑㄩㄝ":"缺蒛闕","ㄑㄩㄝˊ":"瘸","ㄑㄩㄝˋ":"却卻埆壳愨慤搉榷殻毃灍燩皵硞确碏確碻礐郄闋雀騥魥","ㄑㄩㄢ":"圈圏峜弮悛惓棬箞絟","ㄑㄩㄢˇ":"呟汱犬犭琄甽畎綣","ㄑㄩㄢˊ":"佺全姾婘孉巏恮拳搼権權泉洤湶灥牷犈瑔痊硂筌縓荃葲蜷蠸觠詮跧踡輇醛銓鐉顴駩騡鬈鰁齤","ㄑㄩㄢˋ":"券劝勌勧勸烇牶絭","ㄑㄩㄣ":"峮踆逡","ㄑㄩㄣˊ":"宭羣群裙","ㄑㄩㄥ":"宆焪熍穹芎銎","ㄑㄩㄥˊ":"儝卭惸桏棾橩焭煢琼璚瓊睘瞏窮竆笻筇蒆藑藭蛩讂赹跫輁邛","ㄒㄧ":"俙傒僁僖兮凞卤厀吚吸唏唽嘻噏壐奚娭媐嬆嬉孈屖嵠巂巇希徆徯怷怸恓悉悕惁扱捿携擕攜晞晰晳暿曦析桸榽樨橀欷歖氥浠淅溪烯焁焈焬熈熙熹熺熻燍燨爔牺犀犧玺琋瓗疧皙盻睎瞦硒礂禧稀窸粞繥羲膝莃菥蜥螅螇螝蟋蠵西觿誒譆豀豨豯貕蹊郋酅醯鏭鑴隵饎騱驨鵗鼷","ㄒㄧˇ":"匸喜囍屣徙憘憙敼枲洗漇狶璽簁糦縰葈葸蓰蟢諰蹝躧鰓","ㄒㄧˊ":"媳嶍席息惜憇昔棤椺槢檄欯漝焟熄獥瘜習蒠蓆薂褶襲覡謵趘趞錫鎴隰霫飁騽鰼","ㄒㄧˋ":"係卌呬嘅嚊嚱墍夕屓屭忥怬恄戲椞欪歙汐滊潝潟熂犔矽磶禊稧穸系細綌縘翕翖肸肹舃舄蒵蕮虩衋褉覤謑赥赩郤鄎釳釸鎎隙隟霼餼鬩黖","ㄒㄧㄚ":"傄嗐岈敮瞎蝦鍜閕颬","ㄒㄧㄚˊ":"侠俠冾匣叚呷峡峽挟挾捾斜暇柙炠烚狎狭狹珨瑕硤碬磍祫笚筪縀縖翈舝蕸轄遐鎋陕陜陿霞魻黠","ㄒㄧㄚˋ":"丅下厦嚇夏夓廈懗欱煆疜睱罅","ㄒㄧㄝ":"些揳歇爕蠍","ㄒㄧㄝˇ":"寫藛血","ㄒㄧㄝˊ":"劦勰协協叶嗋垥奊峫恊愶慀拹搚旪熁燲瑎籺綇綊纈翓脅脥膎蝢衺襭諧邪鞋龤","ㄒㄧㄝˋ":"伳偰写卸噧妎媟屑屟屧嶰廨徢懈斺暬楔榍榭泄洩渫澥瀉瀣灺炧炨烲焎燮獬疶碿祄糏紲絏絬緤缷脇薤蟹蠏衸褻謝躞邂韰駴骱齘齛齥","ㄒㄧㄠ":"侾削呺哮嘋嘐囂婋宯宵彇憢撨枵梟櫹歊毊洨消涍潚瀟灱烋焇獢痚痟硝硣穘窙簘簫綃膮萷蕭藃虈虓蛸蟂蟰蠨踃逍鄥銷霄顤驍髐魈鴞鴵","ㄒㄧㄠˇ":"小暁曉皢筱篠謏","ㄒㄧㄠˊ":"笅誵郩","ㄒㄧㄠˋ":"俲傚关効咲嘨嘯娎孝恔效歗熽笑肖藠踍酵","ㄒㄧㄡ":"休俢修咻庥樇滫潃烌羞脩臹茠蓚蓨貅銝鎀鏅飍饈髤髹鱃鵂","ㄒㄧㄡˇ":"朽糔","ㄒㄧㄡˋ":"嗅岫殠溴玊珛琇璓秀綉繍繡臰螑袖褎褏銹鏥鏽齅","ㄒㄧㄢ":"仙仚先奾姍姗嬐孅屳廯彡忺憸掀攕暹杴枮氙澖灦珗祆秈箲籼纎纖苮蓒襳蹮躚酰銛銽韯韱鮮鱻鶱","ㄒㄧㄢˇ":"冼姺尟尠嶮幰搟攇毨烍燹獫獮玁癬礆禒筅蘚蜆譣赻跣銑鋧鍌險韅顕顯齴","ㄒㄧㄢˊ":"咸唌啣娹嫌嫺嫻弦憪涎燅甉痃癇癎礥簚絃胘臤舷葴蛝衘諴賢輱醎銜閑閒鷳鷴鷼鹹麙","ㄒㄧㄢˋ":"俔僩僴咞哯唺垷姭娊峴憲撊晛橌櫶涀瀗献獻現睍絤綫線縣羨腺膁臔莧藖誢豏贒軐錎限陷霰餡麲","ㄒㄧㄣ":"俽兟噷妡廞心忄忻惞新昕欣歆炘盺芯莘薪訢辛邤鈊鋅鑫馨","ㄒㄧㄣˇ":"伈","ㄒㄧㄣˊ":"攳杺襑鄩鬵","ㄒㄧㄣˋ":"信卂焮煡膷舋衅訫釁阠顖馸","ㄒㄧㄤ":"勷啌廂忀欀湘瓖相箱緗纕舡葙薌襄郷鄉鄊鄕鑲香驤麘","ㄒㄧㄤˇ":"享亯响嚮想晑響餉饗饟鮝鯗鱶","ㄒㄧㄤˊ":"佭吀哶夅庠栙祥絴翔詳跭鴹","ㄒㄧㄤˋ":"像勨向嶑巷恦曏様橡潒珦萫蟓蠁襐象銄鐌鑜闀闂項鱌","ㄒㄧㄥ":"垶嬹惺星曐煋猩瑆皨篂胜腥興蛵觪觲馫騂鮏鯹","ㄒㄧㄥˇ":"擤渻睲醒","ㄒㄧㄥˊ":"侀刑坓型形洐滎濴烆硎胻行邢郉鉶鋞陘","ㄒㄧㄥˋ":"倖啈姓婞幸性悻杏涬緈臖荇莕","ㄒㄩ":"亏倠偦吁呴嘘噓墟嬃嬬幁戌扝旴楈欨歔殈盱稰糈縃繻胥蕦虗虚虛蝑訏譃鑐需須驉鬚魖","ㄒㄩˇ":"冔喣姁昫栩湑煦珝盨繏許詡諝鄦醑","ㄒㄩˊ":"俆徐","ㄒㄩˋ":"伵侐勖勗卹叙垿壻婿序怴恤惐慉敍敘旭槒欰歘汿沀洫溆漵潊烅珬畜盢瞁瞲稸絮緒緖續聟芧蓄藇藚訹賉酗銊頊魆魣鱮","ㄒㄩㄝ":"吙嶨薛辥靴鞾","ㄒㄩㄝˇ":"雪鱈","ㄒㄩㄝˊ":"乴壆學斅斈澩燢穴觷踅雤鷽学","ㄒㄩㄝˋ":"坹岤桖泬袕謞","ㄒㄩㄢ":"佡儇喧塤壎媗宣弲愃愋揎昍晅暄暅梋瑄矎禤箮翧翾萱萲蕿藼蘐蝖蠉諠諼譞軒鋗鍹","ㄒㄩㄢˇ":"咺烜选選","ㄒㄩㄢˊ":"伭妶婱嫙懸旋暶檈漩玄玹琁璇璿蚿蜁誸还","ㄒㄩㄢˋ":"姰怰敻昡楥楦泫渲炫眩眴絢縼蔙衒袨贙鉉鏇鞙","ㄒㄩㄣ":"勛勲勳坃壦峋曛焄熏燻爋獯矄纁臐蔒薫薰蘍醺","ㄒㄩㄣˊ":"偱咰噚尋巡廵徇循恂撏旬杊枔栒槆樳橁毥洵潯燖珣璕畃紃荀蟳詢郇馴駨鱏鱘","ㄒㄩㄣˋ":"伨侚巽殉殾汛潠狥訊訓訙賐迅迿遜鑂","ㄒㄩㄥ":"兄兇凶匈忷恟汹洶胷胸訩詾","ㄒㄩㄥˊ":"熊赨雄","ㄒㄩㄥˋ":"夐焸詗","ㄓ":"之倁卮吱巵搘支攵枝枳栀梔椥榰汁汥疷知祗祬秓秖秪綕織肢胑胝脂芝蜘衼跖隻馶鳷鴟鴲鼅","ㄓˇ":"劧厎只咫址坁夂帋徴恉抧指旨晊栺止沚淽滍疻砋祉紙芷茝藢襧訨趾軹酯阯黹","ㄓˊ":"侄值坧埴執墌妷姪嬂慹懫执摭擲擿柣植樴櫍殖漐犆瓆瓡直礩禃秷稙縶聀職膱蘵蟄蟙褁質蹠躑軄釞馽","ㄓˋ":"伿値偫儨制劕厔垁娡寘峙崻帙幟庢庤彘徝志忮憄懥挃摯斦智桎治洔洷淛滯炙狾猘璏畤疐痔痣祑秩秲稚稺穉窒筫紩緻置翐胵腟膣至致臸芖蛭袟袠製覟觗觢觶誌豑豸貭贄跱躓輊迣遰郅銍鋕鑕陟隲雉駤騭騺驇鴙鴩鷙","ㄓㄚ":"偧喳扎抯挓揸摣柤査楂樝渣皻謯齄齇","ㄓㄚˇ":"厏搩眨砟苲踷鮓","ㄓㄚˊ":"剳劄哳札煠牐紥紮蚻蠿鍘閘霅","ㄓㄚˋ":"乍吒咋咤宱搾柵榨溠灹炸痄簎蚱蜡詐醡齚","ㄓㄜ":"嫬晢螫遮","ㄓㄜˇ":"者赭鍺","ㄓㄜˊ":"哲啠喆嚞囁埑慴懾扸折摺晣棏歽瓋砓磔礋籷耴虴蜇襵謫謺讁讋讘輒輙轍銸鮿鸅","ㄓㄜˋ":"柘樜檡浙烢蔗蟅這鷓","ㄓㄜ˙":"著","ㄓㄞ":"夈捚摘斋斎榸膪齋","ㄓㄞˇ":"岝窄鉙","ㄓㄞˊ":"宅","ㄓㄞˋ":"債寨瘵砦","ㄓㄟˋ":"这","ㄓㄠ":"佋召嘲妱巶招昭晁朝盄窼謿釗鉊鍣駋","ㄓㄠˇ":"找沼爪爫瑵菬","ㄓㄠˊ":"着","ㄓㄠˋ":"兆垗旐曌枛棹櫂炤照燳狣瞾笊箌籱罩羄肁肇肈詔趙雿鵫","ㄓㄡ":"侜周喌嚋婤州徟洀洲淍烐珘盩矪粥舟譸賙輈輖週郮銂霌騆鵃","ㄓㄡˇ":"帚晭疛睭箒肘鯞","ㄓㄡˊ":"妯軸","ㄓㄡˋ":"伷僽冑呪咒咮宙怞昼晝甃皺籀籒籕紂縐繇胄葤詋酎駎","ㄓㄢ":"噡嶦旃旜栴氈沾瞻薝覘詀詹譠譫讝趈邅鉆閚霑餰饘驙魙鱣鸇","ㄓㄢˇ":"嫸展嶄搌斬榐樿橏琖皽盞蹍醆颭","ㄓㄢˋ":"佔偡占嶘战戦戰暫棧椾湛站綻菚蘸虥虦覱蹔輚顫驏","ㄓㄣ":"偵堻媜嫃寊帪搸斟椹楨榛樼殝溱潧獉珍珎瑊甄眞真砧碪禎禛箴籈胗臻蒖蒧蓁薽貞赬轃遉酙針鉁錱鍼靕駗鱵","ㄓㄣˇ":"姫屒弫抌抮昣晸枕畛疹眕祳稹笉紾絼縝縥聄袗覙診軫辴餮鬒黕黰","ㄓㄣˋ":"侲圳塦娠挋振揕敶朕栚桭眹紖蜄誫賑鎭鎮陣震鴆","ㄓㄤ":"傽墇嫜張彰慞暲樟漳獐璋章蔁蟑遧鄣餦騿鱆麞","ㄓㄤˇ":"仉掌漲鞝","ㄓㄤˋ":"丈仗仧兏嶂帳幛扙杖涱痮瘬瘴瞕粀脹賬镸障","ㄓㄥ":"争埩姃峥崢征徰徵挣掙瀓炡烝爭猙癥眐睁睜箏篜聇蒸諍鉦錚鬇鴊","ㄓㄥˇ":"愸抍拯撜整氶糽","ㄓㄥˋ":"幀憕政正症証證鄭鋥","ㄓㄨ":"侏劯敱朱株橥櫧櫫洙潴瀦猪珠硃祩絑茱蕏藷蛛蝫蠩袾觰誅諸豬邾銖駯鮢鯺鴸鼄","ㄓㄨˇ":"丶主嘱囑壴孎拄欘泞渚濐煑煮瘃眝瞩矚砫罜詝貯陼麈","ㄓㄨˊ":"劚斸曯朮术灟炢烛燭爥窋竹竺笁筑築篫舳茿蓫蠋蠾趉躅逐鱁","ㄓㄨˋ":"佇住俼助嗻坾宁宔嵀拀杼柱柷樦櫡殶注炷疰祝竚筯箸紵紸羜翥苧莇蛀註諔跓軴鉒鋳鑄霔飳馵駐麆","ㄓㄨㄚ":"抓撾檛髽","ㄓㄨㄛ":"捉桌槕穛","ㄓㄨㄛˊ":"丵仢倬剢劅卓叕啄啅噣圴妰娺彴拙撯擆擢斀斫斮斱斲斵晫梲棁棳椓汋泎浞涿濁濯灼炪烵焯犳琢琸硺禚窡篧罬聉茁蝃諑謶踔酌鉵錣鐯鐲鷟","ㄓㄨㄞ":"拽","ㄓㄨㄞˇ":"跩","ㄓㄨㄞˋ":"顡","ㄓㄨㄟ":"椎腄追錐隹騅鴭鵻","ㄓㄨㄟˇ":"沝","ㄓㄨㄟˋ":"墜惴硾礈笍綴縋膇贅鑆餟","ㄓㄨㄢ":"叀塼嫥專瑼甎磚篿膞蒓蟤鄟顓鱄","ㄓㄨㄢˇ":"囀竱轉","ㄓㄨㄢˋ":"僎堟撰灷瑃瑑篆籑縳蒃襈譔賺饌","ㄓㄨㄣ":"宒窀肫衠訰諄迍","ㄓㄨㄣˇ":"准凖準綧隼鶽","ㄓㄨㄣˋ":"稕","ㄓㄨㄤ":"妆妝娤庄庒梉樁疞粧糚荘莊裝","ㄓㄨㄤˇ":"奘","ㄓㄨㄤˋ":"壮壯壵撞焋状狀","ㄓㄨㄥ":"中伀刣妐幒彸徸忠忪柊汷泈炂煄盅籦終舯蔠螽衳衷蹱銿鍾鐘鴤","ㄓㄨㄥˇ":"冢喠塚歱種腫踵","ㄓㄨㄥˋ":"乑仲众偅堹妕媑尰湩狆眾筗緟茽蚛衆衶褈諥重","ㄔ":"卨吃呞哧喫嗤噄妛媸彲摛瓻痴癡眵瞝离笞粚絺脪蚩螭訵誺貾郗魑鵄黐齹","ㄔˇ":"伬侈傂呎垑姼尺恀恥拸搋擨欼歯耻蚇褫誃豉趍鉹齒","ㄔˊ":"俿匙墀岻弛徥徲忯持栘歭池汦泜箈箎篪耛茌茬荎蚳謘赿踟遅遟遲馳","ㄔˋ":"乿侙傺勅勑卶叱呹彳恜慗慸憏懘戠抶摰敕斥旘杘栻淔灻烾熾痓痸瘛眙翄翅翤赤趐趩跮遫鉓雴飭鶒鷘","ㄔㄚ":"偛叉嗏差扠挿插揷杈疀肞臿艖芆銟鎈餷","ㄔㄚˇ":"蹅鑔","ㄔㄚˊ":"嚓垞察搽摖查槎檫碴秅茶褨詧鍤","ㄔㄚˋ":"仛侘剎奼姹岔汊紁衩詫","ㄔㄜ":"俥唓硨莗蛼車","ㄔㄜˇ":"偖奲扯撦","ㄔㄜˋ":"勶呫坼屮徹掣撤澈爡瞮硩迠頙","ㄔㄞ":"偨拆釵靫","ㄔㄞˊ":"儕喍柴犲祡豺","ㄔㄞˋ":"囆瘥蠆袃訍","ㄔㄠ":"弨怊抄欩罺訬超鈔","ㄔㄠˇ":"吵巐炒煼眧粆麨","ㄔㄠˊ":"啁巢巣樔潮轈鄛鼂","ㄔㄠˋ":"耖觘","ㄔㄡ":"抽搊搐犨犫瘳篘","ㄔㄡˇ":"丑丒吜杽瞅醜魗","ㄔㄡˊ":"仇儔嬦惆愁懤栦椆燽疇皗稠筹籌紬絒綢菗薵裯詶讎讐躊酧酬醻雔鯈","ㄔㄡˋ":"憱簉臭遚","ㄔㄢ":"嬓惉摻攙梴脠袩襜辿鋓","ㄔㄢˇ":"丳剗剷囅嵼幝摌旵滻灛燀產産簅繟蕆諂譂讇醦鏟閳闡","ㄔㄢˊ":"僝劖婵嬋孱嶃巉廛棎欃毚湹潹潺澶瀍瀺煘獑磛禪緾纏纒艬蟬蟺蟾誗讒躔轏鄽酁鋋鑱饞","ㄔㄢˋ":"儳嚵懺硟羼韂","ㄔㄣ":"嗔堔捵搷棽琛瞋諃謓賝郴","ㄔㄣˇ":"墋夦硶磣裖贂踸鍖","ㄔㄣˊ":"伔塵宸尘忱愖敐晨曟栕樄沈沉煁牨瘎臣臦茞莀莐蔯薼螴訦諶軙辰迧鈂陳霃鷐麎","ㄔㄣˋ":"儭櫬疢藽襯讖趁趂齓齔","ㄔㄤ":"倀倡娼昌晿淐猖琩菖裮錩閶鯧鱂鼚","ㄔㄤˇ":"僘厰場廠敞昶氅鋹","ㄔㄤˊ":"償嘗嚐塲嫦常徜瑺瓺甞粻腸膓萇裳鋿鏛長鱨","ㄔㄤˋ":"唱悵暢畼誯韔鬯","ㄔㄥ":"偁埥崝撐撑棦橕檉泟浾爯牚琤瞠稱竀緽蟶鏳鏿阷頳饓","ㄔㄥˇ":"塣庱徎悜睈逞騁","ㄔㄥˊ":"丞乘呈城埕堘塍塖娍宬峸惩懲成承挰掁揨晟棖橙洆湞溗澂澄珵珹畻盛程窚筬絾脀脭荿裎誠郕酲鋮騬","ㄔㄥˋ":"称穪靗","ㄔㄨ":"出初岀誳貙趎齣","ㄔㄨˇ":"儲憷杵柠椘楚楮檚濋礎禇處褚齭齼","ㄔㄨˊ":"厨幮廚橱櫥滁犓篨耝耡芻蒢蒭藸蜍豠跦蹰躇躕鉏鋤除雏雛鶵","ㄔㄨˋ":"亍傗儊嘼处怵敊斶歜泏滀琡矗竌絀臅觸豖踀鄐閦黜","ㄔㄨㄛ":"戳","ㄔㄨㄛˋ":"吷啜嚽娖婥婼惙擉歠涰珿畷磭竐綽繛諁趠輟辵辶逴遬酫醊鋜鑡齪","ㄔㄨㄞˇ":"揣","ㄔㄨㄞˊ":"膗","ㄔㄨㄞˋ":"踹","ㄔㄨㄟ":"吹炊磓龡","ㄔㄨㄟˊ":"倕垂埀娷捶搥桘棰槌湷甀箠綞菙錘鎚陲顀","ㄔㄨㄟˋ":"諈","ㄔㄨㄢ":"圌巛川氚瑏穿","ㄔㄨㄢˇ":"喘舛荈","ㄔㄨㄢˊ":"傳暷椽歂篅舩船諯輲遄餯","ㄔㄨㄢˋ":"串夼汌玔腨賗釧","ㄔㄨㄣ":"媋旾春暙杶椿焞萅輴鰆鶞","ㄔㄨㄣˇ":"偆僢堾惷睶箺萶蝽蠢踳","ㄔㄨㄣˊ":"唇憌浱淳湻滣漘純脣蓴醇醕錞陙韕鯙鶉","ㄔㄨㄤ":"刅刽剏剙憃戧摐牎牕瘡窓窗窻","ㄔㄨㄤˇ":"摤漺闖","ㄔㄨㄤˊ":"噇幢床漴牀疒","ㄔㄨㄤˋ":"刱創愴獊","ㄔㄨㄥ":"充冲嘃忡憧摏沖浺珫祌舂茺衝蹖","ㄔㄨㄥˇ":"埫寵","ㄔㄨㄥˊ":"崇崈痋种翀茧蝩蟲隀","ㄔㄨㄥˋ":"揰瘇銃","ㄕ":"失尸屍师師施湤溮溼濕獅瑡箷絁葹蒒蓍虱蝨螄褷襹詩迉邿釶鍦魳鯴鰤鳲鳾鶳","ㄕˇ":"使史始屎矢笶纚豕鉂駛","ㄕˊ":"什十塒实実寔實拾时旹時榯湁湜溡炻石祏蒔蝕遈鉐食鰣鼫鼭","ㄕˋ":"世丗乨事仕侍兘冟势勢卋叓呩唑嗜噬士奭媞嬕室崼市式弑弒恃戺拭揓是昰柹柿氏澨烒眂眎眡睗示筮簭絉翨舐舓褆襫視詍試誓諟諡謚識貰軾逝適遾釋鈰鉽銴飾餙餝","ㄕㄚ":"帴挱摋桬榝樧殺沙煞猀痧砂硰紗繺莎蔱裟鎩髿魦鯊鯋","ㄕㄚˇ":"傻儍緵繌訯","ㄕㄚˊ":"啥","ㄕㄚˋ":"刹喢嗄歃箑翣萐閯霎","ㄕㄜ":"奓奢檨畭畲譇賒賖","ㄕㄜˇ":"捨","ㄕㄜˊ":"佘揲甚舌虵蛇蛥","ㄕㄜˋ":"厙射捑攝欇涉渉灄猞社舍舎蔎蠂設赦韘騇麝","ㄕㄞ":"篩","ㄕㄞˇ":"骰","ㄕㄞˋ":"晒曬閷","ㄕㄟˊ":"誰","ㄕㄠ":"娋弰捎旓梢燒稍筲艄莦蕱輎颵髾鮹","ㄕㄠˇ":"少","ㄕㄠˊ":"勺柖牊玿芍韶","ㄕㄠˋ":"劭卲哨潲睄紹綤袑邵","ㄕㄡ":"収收荍","ㄕㄡˇ":"守手扌掱艏首","ㄕㄡˊ":"熟","ㄕㄡˋ":"受售垨壽寿授涭狩獸瘦綬膄鏉","ㄕㄢ":"傓删刪剼山扇挻掺搧撡杉檆潸澘烻煽狦珊穇笘縿羴羶舢芟苫衫跚邖鯅","ㄕㄢˇ":"晱睒覢閃陝","ㄕㄢˋ":"僐儃单単善墠墡嬗掞摲擅栅汕炶熌疝磰繕膳蟮訕謆譱贍赸鄯釤銏饍騸鱓鱔","ㄕㄣ":"伸侁呻妽屾峷扟敒柛氠深燊珅甡甧申瘮眒砷籶籸紳胂葠蔘裑訷詵身鉮駪鯓鵢","ㄕㄣˇ":"哂嬸宷寀審瀋瞫矤矧覾訠諗讅邥頣魫","ㄕㄣˊ":"神","ㄕㄣˋ":"愼慎抻昚涁渗滲眘脤腎葚蜃趻鋠","ㄕㄤ":"傷商墒慯殤滳漡蔏螪觴謪鬺","ㄕㄤˇ":"晌賞","ㄕㄤˋ":"丄上仩姠尙尚爙蠰","ㄕㄥ":"勝升呏声斘昇殅殸泩湦焺牲狌珄生甥笙聲苼鉎鍟阩陞陹鵿鼪","ㄕㄥˇ":"偗省眚箵","ㄕㄥˊ":"憴縄繩譝鱦","ㄕㄥˋ":"乗剩剰垩墭嵊晠椉榺琞聖蕂貹賸","ㄕㄨ":"姝忬抒摴攄書杸枢梳樗樞橾殊殳毺疏祋紓綀舒蔬藲軗輸陎鵨","ㄕㄨˇ":"婌属屬數暑潻癙糬署薥薯蜀钃鸀黍鼠","ㄕㄨˊ":"叔埱塾孰尗掓淑焂璹秫菽蒣虪襡贖跾","ㄕㄨˋ":"倏倐儵墅尌庶庻恕戍捒数暏曙束樹沭漱澍濖竪籔翛荗蒁術裋豎述鉥錰鏣鶐","ㄕㄨㄚ":"刷唰鮛","ㄕㄨㄚˇ":"耍","ㄕㄨㄚˋ":"誜","ㄕㄨㄛ":"哾說説","ㄕㄨㄛˋ":"嗍妁揱搠朔槊欶爍獡矟碩箾蒴蟀鎙鑠","ㄕㄨㄞ":"摔榱縗衰","ㄕㄨㄞˇ":"甩","ㄕㄨㄞˋ":"卛帥繂","ㄕㄨㄟˇ":"水","ㄕㄨㄟˊ":"脽","ㄕㄨㄟˋ":"帨涗涚睡祱稅税蜕","ㄕㄨㄢ":"拴栓閂","ㄕㄨㄢˋ":"涮","ㄕㄨㄣˇ":"吮揗楯賰","ㄕㄨㄣˋ":"橓瞚瞤瞬舜蕣順鬊","ㄕㄨㄤ":"双孀孇欆礵艭雙霜騻驦鷞鸘","ㄕㄨㄤˇ":"塽慡樉爽縔逺","ㄕㄨㄤˋ":"灀","ㄖˋ":"日衵釰鈤馹","ㄖㄜˇ":"叒喏惹","ㄖㄜˋ":"渃焫熱爇","ㄖㄠˇ":"擾","ㄖㄠˊ":"嬈蕘蟯襓饒","ㄖㄠˋ":"繞遶隢","ㄖㄡˇ":"煣粈糅鍕韖","ㄖㄡˊ":"媃揉柔楺渘瑈瓇禸脜腬葇蝚蹂輮鍒鞣鰇鶔","ㄖㄡˋ":"肉","ㄖㄢˇ":"冄冉呥姌媣染橪珃苒髯","ㄖㄢˊ":"嘫然燃繎肰蚺蛅衻袡髥","ㄖㄣˇ":"忍栠栣棯秹稔腍荏荵","ㄖㄣˊ":"人仁儿壬妊忈忎朲秂紝芢銋魜","ㄖㄣˋ":"仞任刃刄姙屻恁杒梕牣紉絍肕衽袵訒認軔軠鈓靭韌飪餁鵀","ㄖㄤ":"嚷","ㄖㄤˇ":"壤攘穰躟","ㄖㄤˊ":"儴瀼獽瓤禳蘘鬤","ㄖㄤˋ":"懹讓","ㄖㄥ":"扔","ㄖㄥˊ":"仍礽辸陾","ㄖㄥˋ":"芿","ㄖㄨˇ":"乳侞汝肗辱","ㄖㄨˊ":"偄儒嚅如孺帤擩曘桇渪濡燸瑌筎臑茹蕠薷蠕袽襦邚醹銣顬鱬鴑鴽","ㄖㄨˋ":"傉入嗕媷宍洳溽縟蓐褥鄏","ㄖㄨㄛˋ":"偌弱掿搻楉箬篛若蒻鄀鶸","ㄖㄨㄟˇ":"惢桵橤繠蕊蕋蘂蘃","ㄖㄨㄟˊ":"婑甤緌蕤","ㄖㄨㄟˋ":"叡壡枘汭瑞睿芮蚋銳鋭","ㄖㄨㄢˇ":"媆朊瓀碝礝緛耎蝡軟輭阮","ㄖㄨㄢˊ":"堧壖撋","ㄖㄨㄣ":"犉","ㄖㄨㄣˋ":"橍潤閏","ㄖㄨㄥˇ":"傇冗坈宂氄茸","ㄖㄨㄥˊ":"媶嬫容峵嵱嶸戎曧栄榕榮榵毧溶濚瀜烿熔爃狨瑢穁絨縙羢肜茙荣蓉融螎蠑褣鎔駥髶鰫鱅鷛","ㄗ":"兹咨嗞姕姿孖孜孳孶崰嵫栥椔淄湽滋澬玆甾禌秶稵粢紎絘緇茊茲菑葘蠀訾諮貲資赼趑趦輜輺鄑鈭錙鍿鎡頾頿髭鯔鰦鶅鷀鼒齍齜","ㄗˇ":"仔吇呰啙子杍梓榟滓矷秄秭笫籽紫耔胏芓茈虸訿釨","ㄗˋ":"倳剚字恣扻漬牸眥眦胔胾自茡髊","ㄗㄚ":"匝咂嘁帀抸沞迊鉔","ㄗㄚˇ":"鮺","ㄗㄚˊ":"偺咱砸磼襍雑雜雥韴","ㄗㄜˇ":"怎","ㄗㄜˊ":"則嘖岅岞崱幘択擇沢溭澤皟瞔笮耫舴萴蠈蠌謮責賊賾迮飵鰂鱡齰","ㄗㄜˋ":"仄夨庂昃昗歵汄稄","ㄗㄞ":"哉栽渽災灾烖睵賳","ㄗㄞˇ":"宰崽縡","ㄗㄞˋ":"儎再在扗洅載饡","ㄗㄟˊ":"戝","ㄗㄠ":"傮糟蹧遭醩","ㄗㄠˇ":"早枣棗澡璪繰薻藻蚤","ㄗㄠˊ":"鑿","ㄗㄠˋ":"唕喿噪慥氉灶燥皁皂矂竈謲譟趮躁造","ㄗㄡ":"媰掫棷棸箃緅菆諏謅邹郰鄒鄹陬騶鯫黀齱齺","ㄗㄡˇ":"走赱","ㄗㄡˋ":"奏揍驟","ㄗㄢ":"兂簪簮鐕","ㄗㄢˇ":"儧儹喒噆寁拶揝攅攢昝礸禶趲","ㄗㄢˊ":"糌","ㄗㄢˋ":"劗囋濽灒瓉瓚穳襸讃讚賛贊鄼酇鏨鏩","ㄗㄣˋ":"譖","ㄗㄤ":"匨牂羘臢臧賍贓贜髒","ㄗㄤˇ":"駔","ㄗㄤˋ":"塟臟葬藏銺","ㄗㄥ":"噌増增憎橧熷璔矰磳繒罾譄驓","ㄗㄥˋ":"甑贈","ㄗㄨ":"租蒩","ㄗㄨˇ":"俎爼珇祖組詛阻靻","ㄗㄨˊ":"傶卒哫嗾崒崪捽族稡足踤踿","ㄗㄨˋ":"錊","ㄗㄨㄛ":"嘬","ㄗㄨㄛˇ":"佐左繓","ㄗㄨㄛˊ":"昨椊秨稓筰葃鈼","ㄗㄨㄛˋ":"作做坐夎座怍柞祚糳胙葄袏酢阼","ㄗㄨㄟ":"厜嗺垖塠嶉樶欈纗羧蟕","ㄗㄨㄟˇ":"嘴嶊濢璻觜","ㄗㄨㄟˋ":"墬嶵晬最栬檇檌祽絊罪蕞辠酔醉鋷","ㄗㄨㄢ":"躦鑽","ㄗㄨㄢˇ":"籫纂纉纘","ㄗㄨㄢˋ":"攥鑚","ㄗㄨㄣ":"墫壿尊嶟樽繜罇譐遵鐏鱒鷷","ㄗㄨㄣˇ":"僔噂撙","ㄗㄨㄣˋ":"儁捘燇銌鵕","ㄗㄨㄥ":"倧堫宗嵏嵕嵸惾棕椶熧猣磫稯綜緃縱翪艐葼蝬豵賩踨踪蹤騌騣鬃鬉鬷鯮鯼","ㄗㄨㄥˇ":"偬傯惣愡憁捴揔摠朡焧熜燪総縂總蓗","ㄗㄨㄥˋ":"倊猔瘲粽糉縦","ㄘ":"呲庛疵趀雌骴","ㄘˇ":"佌此泚玼皉跐","ㄘˊ":"嬨慈柌濨珁瓷甆磁礠祠糍茨薋詞辝辞辤辭飺餈鴜鶿","ㄘˋ":"伺佽刺廁朿次莿蚝蛓螆賜","ㄘㄚ":"擦","ㄘㄚˇ":"礤","ㄘㄚˋ":"囃遪","ㄘㄜˋ":"側冊册墄嫧惻憡拺敇測畟矠笧策筞箣粣茦萗蓛","ㄘㄞ":"猜","ㄘㄞˇ":"倸啋婇彩採棌睬綵跴踩采","ㄘㄞˊ":"才材溨纔裁財","ㄘㄞˋ":"埰縩菜蔡","ㄘㄠ":"操糙鄵","ㄘㄠˇ":"愺懆艸艹草騲","ㄘㄠˊ":"嘈嶆曹槽漕艚蓸螬褿鏪","ㄘㄠˋ":"肏艁襙","ㄘㄡˋ":"凑楱湊腠輳","ㄘㄢ":"傪叁参參叅曑湌飡餐驂","ㄘㄢˇ":"惨慘憯朁黲","ㄘㄢˊ":"嬠慙慚残殘蝅蠶蠺","ㄘㄢˋ":"澯燦璨粲薒","ㄘㄣ":"嵾梫","ㄘㄣˊ":"侺埁岑梣涔笒筨","ㄘㄤ":"仺倉傖凔嵢滄艙蒼鶬","ㄘㄤˊ":"蔵鑶","ㄘㄤˋ":"賶","ㄘㄥˊ":"層嶒曾碀竲鄫","ㄘㄥˋ":"蹭","ㄘㄨ":"粗觕麁麄麤","ㄘㄨˊ":"徂殂","ㄘㄨˋ":"促卆噈梀槭殧猝瘯簇縬蔟誎趗踧蹙蹴蹵醋鉃鏃顣鼀","ㄘㄨㄛ":"搓撮磋蒫蹉遳","ㄘㄨㄛˇ":"瑳縒脞","ㄘㄨㄛˊ":"嵖嵯嵳痤睉矬蔖虘醝鹺","ㄘㄨㄛˋ":"侳剉剒厝挫措莝莡蓌逪銼錯","ㄘㄨㄟ":"催墔崔摧槯獕磪","ㄘㄨㄟˇ":"漼熣璀皠趡鏙","ㄘㄨㄟˊ":"凗慛","ㄘㄨㄟˋ":"伜倅啐啛噿忰悴毳淬焠琗瘁竁粋粹紣綷翆翠脃脆脺膬膵臎萃襊顇","ㄘㄨㄢ":"攛躥鋑鑹","ㄘㄨㄢˊ":"巑櫕欑","ㄘㄨㄢˋ":"殩熶爨竄篡篹簒","ㄘㄨㄣ":"村澊皴竴邨","ㄘㄨㄣˇ":"刌忖","ㄘㄨㄣˊ":"存袸","ㄘㄨㄣˋ":"吋寸籿","ㄘㄨㄥ":"从匆匇囟囪囱従忩怱悤暰枞棇楤樅樬樷漗瑽璁瞛篵緫繱聡聦聪聰苁葱蓯蔥蟌鍐鍯鏓鏦騘驄","ㄘㄨㄥˊ":"叢婃孮徖從悰慒欉淙漎潀潨灇爜琮碂誴賨錝","ㄘㄨㄥˋ":"藂謥","ㄙ":"俬偲凘厮厶司嘶媤廝思恖愢撕斯楒榹泀澌磃禗私簛籭絲緦罳蕬虒蜤蟖蟴覗鉰鍶鐁颸騦鷥鼶禠","ㄙˇ":"死","ㄙˋ":"亖似佀儩兕厠嗣四姒娰孠寺巳杫柶汜泗泤洍涘瀃牭祀禩笥羠耜肂肆蕼貄釲鈻飼駟","ㄙㄚ":"仨撒","ㄙㄚˇ":"洒灑","ㄙㄚˋ":"卅攃櫒蕯薩躠隡颯馺","ㄙㄜˋ":"嗇懎歮歰渋澀澁濇濏瀒犞瑟璱穡穯繬翜色譅趇轖銫鏼雭飋","ㄙㄞ":"噻塞揌毢腮顋","ㄙㄞˋ":"僿簺賽","ㄙㄠ":"慅搔溞瘙繅臊艘颾騷鰠鰺鱢","ㄙㄠˇ":"埽嫂掃","ㄙㄠˋ":"髞","ㄙㄡ":"傁叜嗖廋捜搜摗溲獀蒐蓃螋鄋醙鎪颼餿騪","ㄙㄡˇ":"叟擻櫢瞍藪","ㄙㄡˋ":"凁嗽廀潄瘶","ㄙㄢ":"三叄弎毿犙鬖","ㄙㄢˇ":"仐傘嘇散潵糂糝糣糤繖鏾饊","ㄙㄢˋ":"俕閐","ㄙㄣ":"幓森椮槮穼篸襂","ㄙㄤ":"喪桑桒槡","ㄙㄤˇ":"嗓搡磉褬鎟顙","ㄙㄥ":"僧鬙","ㄙㄨ":"囌櫯甦疎穌蘇蘓踈酥鯂","ㄙㄨˊ":"俗","ㄙㄨˋ":"傃僳嗉塐塑夙嫊宿愫愬憟栜榡樎樕橚殐泝洬涑溯溸溹潥珟璛窣簌粛粟素縤肅膆蓿蔌藗觫訴謖趚速遡鋉餗驌鱐鷫","ㄙㄨㄛ":"傞唆嗦娑挲摍桫梭簑縮莏蓑趖蹜鮻","ㄙㄨㄛˇ":"嗩所摵擌暛溑瑣璅索鎍鎖鎻鏁","ㄙㄨㄛˋ":"蜶逤","ㄙㄨㄟ":"哸夊奞娞毸浽滖濉眭睢綏芕荽荾虽雖鞖","ㄙㄨㄟˇ":"嶲瀡膸髄髓","ㄙㄨㄟˊ":"瓍遀隋随隨雟","ㄙㄨㄟˋ":"亗埣嬘嵗旞檅檖歲歳澻煫燧璲疩睟砕碎祟禭穂穗穟繀繸襚誶譢賥遂邃鐆鐩隧韢","ㄙㄨㄢ":"狻痠酸","ㄙㄨㄢˇ":"匴","ㄙㄨㄢˋ":"祘筭算蒜","ㄙㄨㄣ":"孫搎槂猻蓀蕵薞飧飱","ㄙㄨㄣˇ":"損榫笋筍箰簨鎨","ㄙㄨㄣˋ":"噀巺愻顨","ㄙㄨㄥ":"倯凇娀崧嵩庺憽松枀柗梥檧淞濍硹菘蜙鬆","ㄙㄨㄥˇ":"傱嵷悚愯慫竦耸聳駷","ㄙㄨㄥˋ":"宋訟誦送頌餸","ㄚ":"吖阿","ㄚˋ":"錒","ㄚ˙":"啊","ㄛ":"喔","ㄛˊ":"哦","ㄜ":"妸妿娿婀屙峉疴痾","ㄜˇ":"噁頋","ㄜˊ":"俄吪囮娥峨峩涐珴皒睋硪莪蛾訛誐譌迗鈋鋨額騀魤鵝鵞","ㄜˋ":"偔僫卾厄呃呝咢咹唖噩堊堮屵岋崿嶭悪惡愕扼搤搹擜枙櫮湂琧瘂砐砨磀腭苊萼蕚蘁蚅蝁覨詻諤讍豟軛軶遏鄂鍔鑩閼阨隘頞頟顎餓餩鰐鱷鶚齶","ㄞ":"哀哎唉埃挨","ㄞˇ":"佁噯昹欸毐矮藹躷靄","ㄞˊ":"凒啀嘊捱敳癌皚騃","ㄞˋ":"乂伌僾嗌堨塧嬡愛戹曖濭璦皧瞹砈硋碍礙艾薆譪賹鑀阸靉餲馤鴱","ㄠ":"凹坳垇柪熬軪","ㄠˇ":"媪媼狕芺袄襖镺鴁","ㄠˊ":"厫嗷嗸嶅廒摮敖滶煾爊獒獓璈磝翱翶翺聱蔜螯謷遨鏊鏖隞驁鰲鷔鼇","ㄠˋ":"傲圫墺奡奧嫯嶴慠懊扷抝擙澳燠詏謸","ㄡ":"嘔塸慪櫙欧歐毆漚熰瓯甌瞘膒謳鷗","ㄡˇ":"偶吘湡耦腢蕅藕饇髃","ㄡˊ":"齵","ㄢ":"侌侒厈垵媕嬜安峖庵氨痷盦盫胺腤菴萻葊蓭誝諳銨阥阴隂鞌鞍鮟鵪鶕","ㄢˇ":"俺唵噾埯堷揞晻罯黭","ㄢˊ":"啽玵雸","ㄢˋ":"儑匎匼垾婩岸按暗案桉洝荌遃錌闇隌韽黯","ㄣ":"嗯恩蒽","ㄣˋ":"摁","ㄤ":"腌骯","ㄤˇ":"軮","ㄤˊ":"卬岇昂昻","ㄤˋ":"枊盎醠","ㄥ":"鞥","ㄦ":"児","ㄦˇ":"儞尒尓尔峏栮洱爾珥耳薾迩邇鉺餌駬","ㄦˊ":"侕兒唲栭檽洏而耏聏胹荋袻輀轜陑隭髵鮞鴯","ㄦˋ":"二佴刵咡弍樲毦眲衈誀貮貳","ㄧ":"一伊依医咿噫圪壱壹夁嫛嬄弌悘揖曀檹欹毉泆洢溰漪燚猗瑿禕稦繄蛜衣譩郼醫銥鎄陭鷖黟黳","ㄧˇ":"乙以倚偯尾崺嶬已庡扆扡掜攺旑旖晲椅檥矣礒笖肔胣艤苡苢螘蟻輢轙迆迤逘酏釔鈘鉯顗鳦齮","ㄧˊ":"乁侇儀冝匜咦圯夷姨宐宜宧寲峓嶷巸弬彛彝彞怡恞懿扅暆杝柂桋椸歋沂沶洟熪狏珆瓵疑痍眤眱移簃羡胰萓蛦螔衪袘袲觺訑詒誼謻讉貤貽跠迱迻遺鈶銕鏔頉頤頥顊飴鮧鸃","ㄧˋ":"义亄亦仡伇佚佾俋億刈劓劮勩呭唈囈圛垼埶埸墿奕嫕嬑嬟寱屹嶧帟帠廙异弈弋役怈悒悥意憶懌抑抴挹捙掖撎敡易晹曎曳曵杙枍枻栧棭榏槷槸檍欭殔殪殹毅洂浂浥浳液湙溢潩澺瀷炈焲熠熤熼燡燱玴異疫痬瘞瘱癔益瞖秇穓竩緆縊繶繹羛義羿翊翌翳翼肄肊腋膉臆艗芅萟蓺薏藙藝蘙虉蛡蜴螠袣裔裛襼訲詣譯議讛豙豛豷貖跇軼逸邑醳醷釴鈠鎰鐿阝阣隿霬靾饐驛骮鯣鶂鶃鷁鷊鷧鷾黓齸","ㄧㄚ":"丫俹劜压呀圧壓孲庘押曱椏鴉鴨鵶","ㄧㄚˇ":"亞厊啞庌掗蕥雃雅","ㄧㄚˊ":"伢堐枒涯漄牙犽猚笌芽蚜衙齖","ㄧㄚˋ":"亜圠婭揠氬猰玡砑稏窫聐襾訝谺豄迓錏鐚齾","ㄧㄛ":"唷","ㄧㄛ˙":"嚛","ㄧㄝ":"噎耶蠮","ㄧㄝˇ":"也冶埜壄漜野","ㄧㄝˊ":"捓揶椰爺琊瑘釾鋣鎁","ㄧㄝˋ":"亱偞僷咽啘嚈墷夜嶪嶫弽擛曄枼枽業殗澲燁牃皣瞱瞸礏葉謁鄴鍱鎑鐷靨頁餣饁驜鵺鸈黦","ㄧㄝ˙":"吔","ㄧㄞˊ":"厓娾崕崖睚","ㄧㄠ":"么吆喓喲夭妖幺枖梎楆祅腰葽訞邀","ㄧㄠˇ":"仸偠咬婹宎岆崾抭榚殀溔眑穾窅窈窔舀苭蓔闄騕鷕","ㄧㄠˊ":"倄傜嗂嘵垚堯姚媱崤嶢嶤徭愮揺搖摇暚柼榣殽淆烑爻猇猺珧瑤瑶窑窯窰肴蘨訤謠軺遙鎐鑃颻餆餚鰩","ㄧㄠˋ":"曜瀹熎燿爚獟矅筄纅耀艞葯藥袎要覞讑趭鑰靿鷂鼼","ㄧㄡ":"優呦嚘妋幽忧怮悠憂懮攸櫌瀀纋耰蚴鄾麀","ㄧㄡˇ":"丣友岰庮有梄槱泑湵牖牗禉羐羑聈苃莠蒏蜏酉銪黝","ㄧㄡˊ":"优偤尤峳怣斿楢沋油浟游滺犹猶猷由疣秞肬莤蕕蚰蝣訧輶逌逰遊邎邮郵鈾駀魷鮋","ㄧㄡˋ":"亴佑侑卣又右叹唀囿姷宥峟幼扰柚櫾牰狖祐誘貁迶酭釉鴢鼬","ㄧㄢ":"偣嘕垔奄嫣嬮崦嶖懕懨淹湮漹烟焉煙猒珚硽篶胭臙菸蔫鄢醃閹黫","ㄧㄢˇ":"乵偃儼兖兗剡匽厴姶嵃巘巚广弇惔愝戭扊抁掩揜曮棪椼檿沇渰演琰甗眼罨萒蝘衍裺褗躽郾酓隒馣魘鮎鰋鶠黤黶鼴鼹齞龑","ㄧㄢˊ":"厳喦嚴埏壛壧妍姸娫娮孍岩嵒嵓巌巖巗延揅昖楌檐櫩沿炎炏狿琂研碞礹筵簷綖莚蔅虤蜒言郔鈆閆閰閻顃顏顔鹽麣","ㄧㄢˋ":"偐傿厭唁喭嚥囐堰塩墕妟姲嬊嬿宴彥彦擪擫敥晏暥曕曣椻灔灧灩焰焱燄燕爓牪硏硯艶艷覎觾諺讌讞豓豔贋贗酀醼釅隁雁饜騐騴驗驠鳫鴈鴳鷃鷰","ㄧㄣ":"凐喑囙因堙姻婣愔慇摿栶歅殷氤洇溵潱瘖磤禋秵筃絪緸茵蒑裀諲銦闉陰陻霒霠鞇音韾駰","ㄧㄣˇ":"听吲尹嶾廴引弞檃檼櫽濥濦癮粌縯蘟蚓螾讔赺趛鈏隱靷飲馻","ㄧㄣˊ":"冘吟噖嚚圁垠垦夤婬寅峾崟崯檭殥泿淫滛烎犾狺珢璌碒苂荶蔩訔訡誾鄞釿鈝銀霪鷣齗","ㄧㄣˋ":"乚印垽币廕慭憖憗懚朄洕淾湚猌癊窨胤茚蔭酳隠鮣","ㄧㄤ":"佒咉坱央姎柍楧殃泱眏秧紻胦鉠鍈雵鞅鴦","ㄧㄤˇ":"仰傟勜岟慃懩抰攁氧氱炴痒癢蝆養駚","ㄧㄤˊ":"佯劷垟婸徉揚敭昜暘样楊氜洋烊煬珜瑒瘍眻禓羊羏蛘輰鍚鐊阦阳陽霷颺鰑鸉","ㄧㄤˋ":"怏恙樣漾瀁羕詇諹","ㄧㄥ":"偀噟嚶媖嫈嬰孆孾応應攖朠櫻渶瀴煐瑛瓔甇甖碤礯纓罃罌膺英蘡蝧蠳褮譍譻鑍韺鶑鶧鶯鷪鷹鸎鸚","ㄧㄥˇ":"巊廮影梬浧潁癭矨穎郢鐛頴","ㄧㄥˊ":"僌営塋嬴巆攍楹櫿濙瀅瀛瀠瀯熒營瑩盁盈籝籯縈萾藀蝇螢蠅謍贏迎","ㄧㄥˋ":"媵摬映暎硬膡賏鎣鞕","ㄨ":"剭匫嗚圬媉屋巫弙扵杇歍汙汚污洿烏窏箼腛螐誈誣鄔鎢陓隖鰞鴮鼿","ㄨˇ":"五仵伍侮倵儛午嘸嫵嵨廡忤憮捂摀旿橆武潕牾玝珷瑦甒碔舞躌鵡","ㄨˊ":"亾俉兦吳吴吾呉唔圄娪峿梧毋洖浯無珸璑瞴禑芜茣莁蕪蜈蟱郚鋘鋙鯃鵐鷡鼯","ㄨˋ":"兀務勿卼啎埡塢奦婺寤屼岉忢悞悟悮戊扤敄晤杌榅榲沃沕溩焐煟熃物痦矹窹粅芴蓩誤軏迕逜遌遻銐鋈阢霚霧靰騖齀","ㄨㄚ":"劸哇哌嗗媧徍挖搲攨洼溛漥畖穵窊窪蛙鼃","ㄨㄚˇ":"佤咓瓦邷","ㄨㄚˊ":"娃","ㄨㄚˋ":"腽膃袜襪韈韤","ㄨㄛ":"倭唩涹渦猧窩萵踒","ㄨㄛˇ":"婐我捰","ㄨㄛˋ":"偓卧幄握斡枂楃涴渥濣焥肟臥齷","ㄨㄞ":"歪竵","ㄨㄞˋ":"外","ㄨㄟ":"偎喡喴威媙崴嵔愄揋椳楲渨烓煨燰碨萎葨葳蝛覣逶隇隈鰃鰄","ㄨㄟˇ":"亹偉儰厃壝委娓寪峗崣徫愇暐梶椲洧浘煒猥瑋痏痿磈緯腲艉芛荱葦蒍蓶蔿薳蘤蜲諉踓鍡隗韑韙韡頠颹骩骪骫鮪","ㄨㄟˊ":"危唯囗圍圩媁嵬巍帷幃微惟桅洈湋溦潿濰瀢犩琟癓矀維薇覹違鄬醀鍏闈霺韋鮠","ㄨㄟˋ":"位偽僞叞味喂媦嬀嬒尉徻慰懀未渭潙為爲犚猬畏磑緭罻胃苿菋蔚薉藯蘶蜼蝟螱衛衞褽謂讆贀躗軎轊錗鏏霨餧餵魏鮇","ㄨㄢ":"刓剜帵弯彎湾灣蜿豌","ㄨㄢˇ":"倇唍埦妴婉宛挽晚晩晼梚椀琬畹盌睌睕碗箢綩綰脕菀葂輓鋄鋔錽鎫","ㄨㄢˊ":"丸妧婠完岏抏汍烷玩紈芄頑鯶鰀","ㄨㄢˋ":"仴卍卐忨惋捥獌綄翫腕萬蟃貦贃贎踠","ㄨㄣ":"嗢塭昷殟温溫瑥瘟瞃豱輼轀馧鰛鰮","ㄨㄣˇ":"伆刎勽吻呡桽穏穩肳脗","ㄨㄣˊ":"文炆珳琝瘒紋聞芠蚉蚊螡蟁閿闅雯馼駇魰鳼鴍鴖鼤","ㄨㄣˋ":"問妏彣抆揾搵汶渂璺紊","ㄨㄤ":"尢尣尩尪尫汪","ㄨㄤˇ":"冈往徃惘暀枉棢瀇網网罒罔菵蛧誷輞迬魍","ㄨㄤˊ":"亡彺王蚟","ㄨㄤˋ":"妄忘旺望朢莣迋","ㄨㄥ":"嗡翁螉鎓霐鶲","ㄨㄥˇ":"塕奣嵡暡浻滃瞈聬蓊","ㄨㄥˋ":"瓮甕罋齆","ㄩ":"唹扜毹淤瘀盓穻箊紆虶迂迃","ㄩˇ":"与予俁俣偊傴匬噢噳圉宇寙嶼庾敔斔斞楀瑀瘐祤禹窳篽羽與萭蘌螤語貐鄅雨麌齬","ㄩˊ":"于伃余俞喁堣堬妤娛嬩崳嵎嵛惥愉愚慂懙揄於旟杅桙楡楰榆欤歈歟歶渝漁澞狳玗瑜璵畬盂睮硢祦禺窬竽籅緰羭腧腴臾舁艅茰萮萸蕍蘛虞蝓螸衧褕覦諛謣踰輿轝逾邘鄃酑釪鍝隃隅雓雩餘騟骬魚鮽鰅鷠鸆","ㄩˋ":"兪哊喅喐喩喻噊域堉奥娯娱媀嫗寓峪庽彧御悆悇愈慾戫昱栯棛棜棫櫲欝欥欲毓浴淢淯澦灪焴煜熨燏爩獄獝玉琙瘉癒矞砡礇禦秗稢稶穥籞籲緎繘罭聿育芋芌茟蒮蓹蕷薁蜟蜮袬裕諭譽豫軉輍逳遇遹郁醧鈺銉鋊錥鐭閾隩霱預飫馭驈鬰鬱鬻魊鳿鴥鴧鴪鵒鷸鸒龥","ㄩㄝ":"曰箹約","ㄩㄝˋ":"刖嬳岄岳嶽恱悅悦戉抈捳月樾泧熭爠狘玥礿禴篗籆籥籰粤粵薬蘥蚎蚏越跀跃躍鈅鉞閱閲鸑鸙龠","ㄩㄢ":"冤剈囦嬽寃惌棩淵渁渆渊潫灁眢肙葾蒬蜎蜵裫裷鋺駌鳶鴛鵷鼘鼝","ㄩㄢˇ":"盶遠齳","ㄩㄢˊ":"元円原員园圎園圓垣塬媛媴嫄援杬榞榬櫞沅湲源溒爰猨猭猿獂笎緣羱芫蒝薗蚖蝝蝯螈袁轅邍邧鎱騵魭鶢鶰黿","ㄩㄢˋ":"傆厡夗夘怨愿掾瑗禐縁苑衏褑褤謜院願","ㄩㄣ":"奫暈氲氳緼縕蒀蒕蝹贇","ㄩㄣˇ":"傊允喗夽抎殞渷狁玧磒褞賱輑鈗阭隕霣","ㄩㄣˊ":"云伝勻匀囩妘愪昀枃橒沄溳澐熅熉畇眃秐筠篔紜縜耘耺芸荺蒷蕓貟鄖鋆雲","ㄩㄣˋ":"孕惲愠慍枟煴緷腪蕰薀藴蘊运運鄆醖醞鞰韗韞韵韻餫鶤","ㄩㄥ":"傭嗈噰墉壅庸廱慵擁滽澭灉牅癕癰臃蕹邕郺鄘鏞雍雝饔","ㄩㄥˇ":"俑勇勈咏埇塎彮恿悀愑愹柡永泳涌湧甬禜蛹詠踊踴銢鯒","ㄩㄥˊ":"傛嫆嫞搈槦顒","ㄩㄥˋ":"佣用苚醟"};

const ZHUYIN_PHRASES = {"一下子":"ㄧ ㄒㄧㄚˋ ㄗ˙","一不":"ㄧˊ ㄅㄨˋ","一個":"ㄧ ㄍㄜ˙","一個人":"ㄧ ㄍㄜ˙ ㄖㄣˊ","一個月":"ㄧ ㄍㄜ˙ ㄩㄝˋ","一元":"ㄧˋ ㄩㄢˊ","一切":"ㄧ ㄑㄧㄝˋ","一切都":"ㄧ ㄑㄧㄝˋ ㄉㄡ","一切都是":"ㄧ ㄑㄧㄝˋ ㄉㄡ ㄕˋ","一到":"ㄧˊ ㄉㄠˋ","一刻":"ㄧ ㄎㄜˋ","一只":"ㄧˋ ㄓˇ","一員":"ㄧˋ ㄩㄢˊ","一圓":"ㄧˋ ㄩㄢˊ","一地":"ㄧ ㄉㄧˋ","一席之地":"ㄧ ㄒㄧˊ ㄓ ㄉㄧˋ","一曲":"ㄧ ㄑㄩˇ","一會":"ㄧ ㄏㄨㄟˇ","一會兒":"ㄧ ㄏㄨㄟˇ ㄦ","一有":"ㄧˋ ㄧㄡˇ","一朵":"ㄧ ㄉㄨㄛˇ","一氣":"ㄧˊ ㄑㄧˋ","一氣之下":"ㄧˊ ㄑㄧˋ ㄓ ㄒㄧㄚˋ","一氣呵成":"ㄧˊ ㄑㄧˋ ㄏㄜ ㄔㄥˊ","一洞":"ㄧˊ ㄉㄨㄥˋ","一紙":"ㄧˋ ㄓˇ","一者":"ㄧˋ ㄓㄜˇ","一萬個":"ㄧ ㄨㄢˋ ㄍㄜ˙","一處":"ㄧ ㄔㄨˋ","一輩子":"ㄧ ㄅㄟˋ ㄗ˙","一遍":"ㄧ ㄅㄧㄢˋ","一道":"ㄧˊ ㄉㄠˋ","一部分":"ㄧ ㄅㄨˋ ㄈㄣˋ","一陣子":"ㄧ ㄓㄣˋ ㄗ˙","一顆":"ㄧˋ ㄎㄜ","一點也不":"ㄧ ㄉㄧㄢˇ ㄧㄝˇ ㄅㄨˋ","七個":"ㄑㄧ ㄍㄜ˙","三個":"ㄙㄢ ㄍㄜ˙","三個人":"ㄙㄢ ㄍㄜ˙ ㄖㄣˊ","三個月":"ㄙㄢ ㄍㄜ˙ ㄩㄝˋ","三和路":"ㄙㄢ ㄏㄜˊ ㄌㄨˋ","三重":"ㄙㄢ ㄔㄨㄥˊ","三重區":"ㄙㄢ ㄔㄨㄥˊ ㄑㄩ","三重市":"ㄙㄢ ㄔㄨㄥˊ ㄕˋ","上將":"ㄕㄤˋ ㄐㄧㄤˋ","上校":"ㄕㄤˋ ㄒㄧㄠˋ","上當":"ㄕㄤˋ ㄉㄤˋ","下一個":"ㄒㄧㄚˋ ㄧ ㄍㄜ˙","下為":"ㄒㄧㄚˋ ㄨㄟˊ","不一":"ㄅㄨˋ ㄧ","不一定":"ㄅㄨˋ ㄧ ㄉㄧㄥˋ","不久":"ㄅㄨˋ ㄐㄧㄡˇ","不乏":"ㄅㄨˋ ㄈㄚˊ","不了":"ㄅㄨˋ ㄌㄜ˙","不予":"ㄅㄨˋ ㄩˇ","不以":"ㄅㄨˋ ㄧˇ","不休":"ㄅㄨˋ ㄒㄧㄡ","不佳":"ㄅㄨˋ ㄐㄧㄚ","不來":"ㄅㄨˋ ㄌㄞˊ","不依":"ㄅㄨˋ ㄧ","不停":"ㄅㄨˋ ㄊㄧㄥˊ","不僅":"ㄅㄨˋ ㄐㄧㄣˇ","不僅是":"ㄅㄨˋ ㄐㄧㄣˇ ㄕˋ","不免":"ㄅㄨˋ ㄇㄧㄢˇ","不全":"ㄅㄨˋ ㄑㄩㄢˊ","不公":"ㄅㄨˋ ㄍㄨㄥ","不准":"ㄅㄨˋ ㄓㄨㄣˇ","不凡":"ㄅㄨˋ ㄈㄢˊ","不出":"ㄅㄨˋ ㄔㄨ","不出來":"ㄅㄨˋ ㄔㄨ ㄌㄞˊ","不分":"ㄅㄨˋ ㄈㄣ","不及":"ㄅㄨˋ ㄐㄧˊ","不及格":"ㄅㄨˋ ㄐㄧˊ ㄍㄜˊ","不只":"ㄅㄨˋ ㄓˇ","不只是":"ㄅㄨˋ ㄓˇ ㄕˋ","不可":"ㄅㄨˋ ㄎㄜˇ","不可以":"ㄅㄨˋ ㄎㄜˇ ㄧˇ","不可思議":"ㄅㄨˋ ㄎㄜˇ ㄙ ㄧˋ","不可或缺":"ㄅㄨˋ ㄎㄜˇ ㄏㄨㄛˋ ㄑㄩㄝ","不可能":"ㄅㄨˋ ㄎㄜˇ ㄋㄥˊ","不可避免":"ㄅㄨˋ ㄎㄜˇ ㄅㄧˋ ㄇㄧㄢˇ","不吃":"ㄅㄨˋ ㄔ","不合":"ㄅㄨˋ ㄏㄜˊ","不同":"ㄅㄨˋ ㄊㄨㄥˊ","不同於":"ㄅㄨˋ ㄊㄨㄥˊ ㄩˊ","不含":"ㄅㄨˋ ㄏㄢˊ","不喜歡":"ㄅㄨˋ ㄒㄧˇ ㄏㄨㄢ","不均":"ㄅㄨˋ ㄐㄩㄣ","不堪":"ㄅㄨˋ ㄎㄢ","不多":"ㄅㄨˋ ㄉㄨㄛ","不失":"ㄅㄨˋ ㄕ","不好":"ㄅㄨˋ ㄏㄠˇ","不好意思":"ㄅㄨˋ ㄏㄠˇ ㄧˋ ㄙˋ","不如":"ㄅㄨˋ ㄖㄨˊ","不妨":"ㄅㄨˋ ㄈㄤˊ","不存在":"ㄅㄨˋ ㄘㄨㄣˊ ㄗㄞˋ","不安":"ㄅㄨˋ ㄢ","不完":"ㄅㄨˋ ㄨㄢˊ","不宜":"ㄅㄨˋ ㄧˊ","不容":"ㄅㄨˋ ㄖㄨㄥˊ","不實":"ㄅㄨˋ ㄕˊ","不小":"ㄅㄨˋ ㄒㄧㄠˇ","不少":"ㄅㄨˋ ㄕㄠˇ","不屬於":"ㄅㄨˋ ㄕㄨˇ ㄩˊ","不差":"ㄅㄨˋ ㄔㄚ","不已":"ㄅㄨˋ ㄧˇ","不平":"ㄅㄨˋ ㄆㄧㄥˊ","不平衡":"ㄅㄨˋ ㄆㄧㄥˊ ㄏㄥˊ","不得":"ㄅㄨˋ ㄉㄜˊ","不得不":"ㄅㄨˋ ㄉㄜˊ ㄅㄨˋ","不得已":"ㄅㄨˋ ㄉㄜˊ ㄧˇ","不忍":"ㄅㄨˋ ㄖㄣˇ","不急":"ㄅㄨˋ ㄐㄧˊ","不惜":"ㄅㄨˋ ㄒㄧˊ","不想":"ㄅㄨˋ ㄒㄧㄤˇ","不感":"ㄅㄨˋ ㄍㄢˇ","不懂":"ㄅㄨˋ ㄉㄨㄥˇ","不應":"ㄅㄨˊ ㄧㄥˋ","不應該":"ㄅㄨˋ ㄧㄥ ㄍㄞ","不成":"ㄅㄨˋ ㄔㄥˊ","不把":"ㄅㄨˋ ㄅㄚˇ","不拘":"ㄅㄨˋ ㄐㄩ","不敢":"ㄅㄨˋ ㄍㄢˇ","不敷":"ㄅㄨˋ ㄈㄨ","不明":"ㄅㄨˋ ㄇㄧㄥˊ","不時":"ㄅㄨˋ ㄕˊ","不景氣":"ㄅㄨˋ ㄐㄧㄥˇ ㄑㄧˋ","不曉得":"ㄅㄨˋ ㄒㄧㄠˇ ㄉㄜˊ","不曾":"ㄅㄨˋ ㄘㄥˊ","不服":"ㄅㄨˋ ㄈㄨˊ","不朽":"ㄅㄨˋ ㄒㄧㄡˇ","不止":"ㄅㄨˋ ㄓˇ","不死":"ㄅㄨˋ ㄙˇ","不求":"ㄅㄨˋ ㄑㄧㄡˊ","不法":"ㄅㄨˋ ㄈㄚˇ","不清":"ㄅㄨˋ ㄑㄧㄥ","不準":"ㄈㄡ ㄓㄨㄣˇ","不滿":"ㄅㄨˋ ㄇㄢˇ","不濟":"ㄅㄨˊ ㄐㄧˋ","不然":"ㄅㄨˋ ㄖㄢˊ","不煩":"ㄅㄨˋ ㄈㄢˊ","不爽":"ㄅㄨˋ ㄕㄨㄤˇ","不理":"ㄅㄨˋ ㄌㄧˇ","不甚":"ㄅㄨˊ ㄕㄣˋ","不由":"ㄅㄨˋ ㄧㄡˊ","不由得":"ㄅㄨˋ ㄧㄡˊ ㄉㄜ˙","不當":"ㄅㄨˊ ㄉㄤˋ","不知不覺":"ㄅㄨˋ ㄓ ㄅㄨˋ ㄐㄩㄝˊ","不知所措":"ㄅㄨˋ ㄓ ㄙㄨㄛˇ ㄘㄨㄛˋ","不知道":"ㄅㄨˋ ㄓ ㄉㄠˋ","不禁":"ㄅㄨˋ ㄐㄧㄣ","不穩":"ㄅㄨˋ ㄨㄣˇ","不符":"ㄅㄨˋ ㄈㄨˊ","不等":"ㄅㄨˋ ㄉㄥˇ","不管":"ㄅㄨˋ ㄍㄨㄢˇ","不管事":"ㄅㄨˋ ㄍㄨㄢˇ ㄕˋ","不管是":"ㄅㄨˋ ㄍㄨㄢˇ ㄕˋ","不經":"ㄅㄨˋ ㄐㄧㄥ","不繁":"ㄅㄨˋ ㄈㄢˊ","不聽":"ㄅㄨˋ ㄊㄧㄥ","不肯":"ㄅㄨˋ ㄎㄣˇ","不能":"ㄅㄨˋ ㄋㄥˊ","不能不":"ㄅㄨˋ ㄋㄥˊ ㄅㄨˋ","不能用":"ㄅㄨˋ ㄋㄥˊ ㄩㄥˋ","不與":"ㄅㄨˋ ㄩˇ","不良":"ㄅㄨˋ ㄌㄧㄤˊ","不行":"ㄅㄨˋ ㄒㄧㄥˊ","不見得":"ㄅㄨˊ ㄐㄧㄢˋ ㄉㄜˊ","不規則":"ㄅㄨˋ ㄍㄨㄟ ㄗㄜˊ","不覺":"ㄅㄨˋ ㄐㄩㄝˊ","不覺得":"ㄅㄨˋ ㄐㄩㄝˊ ㄉㄜˊ","不解":"ㄅㄨˋ ㄐㄧㄝˇ","不該":"ㄅㄨˋ ㄍㄞ","不詳":"ㄅㄨˋ ㄒㄧㄤˊ","不說":"ㄅㄨˋ ㄕㄨㄛ","不談":"ㄅㄨˋ ㄊㄢˊ","不走":"ㄅㄨˋ ㄗㄡˇ","不起":"ㄅㄨˋ ㄑㄧˇ","不趕":"ㄅㄨˋ ㄍㄢˇ","不足":"ㄅㄨˋ ㄗㄨˊ","不通":"ㄅㄨˋ ㄊㄨㄥ","不遺餘力":"ㄅㄨˋ ㄧˊ ㄩˊ ㄌㄧˋ","不難":"ㄅㄨˋ ㄋㄢˊ","不需":"ㄅㄨˋ ㄒㄩ","不需要":"ㄅㄨˋ ㄒㄩ ㄧㄠˋ","不須":"ㄅㄨˋ ㄒㄩ","不高":"ㄅㄨˋ ㄍㄠ","世界經濟":"ㄕˋ ㄐㄧㄝˋ ㄐㄧㄥ ㄐㄧˋ","並不能":"ㄅㄧㄥˋ ㄅㄨˋ ㄋㄥˊ","並得":"ㄅㄧㄥˋ ㄉㄜˊ","中和":"ㄓㄨㄥ ㄏㄜˊ","中和市":"ㄓㄨㄥ ㄏㄜˊ ㄕˋ","中央銀行":"ㄓㄨㄥ ㄧㄤ ㄧㄣˊ ㄏㄤˊ","中將":"ㄓㄨㄥ ㄐㄧㄤˋ","中意":"ㄓㄨㄥˋ ㄧˋ","中毒":"ㄓㄨㄥˋ ㄉㄨˊ","中獎":"ㄓㄨㄥˋ ㄐㄧㄤˇ","中選":"ㄓㄨㄥˋ ㄒㄩㄢˇ","中部地區":"ㄓㄨㄥ ㄅㄨˋ ㄉㄧˋ ㄑㄩ","中風":"ㄓㄨㄥˋ ㄈㄥ","丸子":"ㄨㄢˊ ㄗ˙","主從":"ㄓㄨˇ ㄗㄨㄥˋ","主計處":"ㄓㄨˇ ㄐㄧˋ ㄔㄨˋ","主題曲":"ㄓㄨˇ ㄊㄧˊ ㄑㄩˇ","之處":"ㄓ ㄔㄨˋ","九個":"ㄐㄧㄡˇ ㄍㄜ˙","九個月":"ㄐㄧㄡˇ ㄍㄜ˙ ㄩㄝˋ","也不":"ㄧㄝˇ ㄅㄨˋ","也不能":"ㄧㄝˇ ㄅㄨˋ ㄋㄥˊ","乳癌":"ㄖㄨˇ ㄧㄢˊ","乾坤":"ㄑㄧㄢˊ ㄎㄨㄣ","乾隆":"ㄑㄧㄢˊ ㄌㄨㄥˊ","了不起":"ㄌㄧㄠˇ ㄅㄨˋ ㄑㄧˇ","了解":"ㄌㄧㄠˇ ㄐㄧㄝˇ","了解到":"ㄌㄧㄠˇ ㄐㄧㄝˇ ㄉㄠˋ","二個":"ㄦˋ ㄍㄜ˙","二個月":"ㄦˋ ㄍㄜ˙ ㄩㄝˋ","二重":"ㄦˋ ㄔㄨㄥˊ","五個":"ㄨˇ ㄍㄜ˙","五個人":"ㄨˇ ㄍㄜ˙ ㄖㄣˊ","五個月":"ㄨˇ ㄍㄜ˙ ㄩㄝˋ","亞太地區":"ㄧㄚˇ ㄊㄞˋ ㄉㄧˋ ㄑㄩ","亞松森":"ㄧㄚˋ ㄙㄨㄥ ㄙㄣ","亞洲地區":"ㄧㄚˇ ㄓㄡ ㄉㄧˋ ㄑㄩ","交個":"ㄐㄧㄠ ㄍㄜ˙","交通處":"ㄐㄧㄠ ㄊㄨㄥ ㄔㄨˋ","交通銀行":"ㄐㄧㄠ ㄊㄨㄥ ㄧㄣˊ ㄏㄤˊ","交響曲":"ㄐㄧㄠ ㄒㄧㄤˇ ㄑㄩˇ","交響樂團":"ㄐㄧㄠ ㄒㄧㄤˇ ㄩㄝˋ ㄊㄨㄢˊ","亦得":"ㄧˋ ㄉㄜˊ","京都":"ㄐㄧㄥ ㄉㄨ","亮相":"ㄌㄧㄤˋ ㄒㄧㄤˋ","人事處":"ㄖㄣˊ ㄕˋ ㄔㄨˋ","人參":"ㄖㄣˊ ㄕㄣ","人和":"ㄖㄣˊ ㄏㄜˊ","人數":"ㄖㄣˊ ㄕㄨˋ","人為":"ㄖㄣˊ ㄨㄟˊ","什麼":"ㄕㄜˊ ㄇㄛˊ","什麼事":"ㄕㄜˊ ㄇㄛˊ ㄕˋ","什麼人":"ㄕㄜˊ ㄇㄛˊ ㄖㄣˊ","什麼的":"ㄕㄜˊ ㄇㄛˊ ㄉㄜ˙","仁和":"ㄖㄣˊ ㄏㄜˊ","他認為":"ㄊㄚ ㄖㄣˋ ㄨㄟˊ","代數":"ㄉㄞˋ ㄕㄨˋ","代為":"ㄉㄞˋ ㄨㄟˊ","以為":"ㄧˇ ㄨㄟˊ","以為是":"ㄧˇ ㄨㄟˊ ㄕˋ","件數":"ㄐㄧㄢˋ ㄕㄨˋ","份量":"ㄈㄣˋ ㄌㄧㄤˋ","仿佛":"ㄈㄤˇ ㄈㄨˊ","仿冒":"ㄈㄤˇ ㄇㄠˋ","休假":"ㄒㄧㄡ ㄐㄧㄚˋ","伺服":"ㄙˋ ㄈㄨˊ","但不":"ㄉㄢˋ ㄅㄨˋ","位子":"ㄨㄟˋ ㄗ˙","位數":"ㄨㄟˋ ㄕㄨˋ","低調":"ㄉㄧ ㄉㄧㄠˋ","住處":"ㄓㄨˋ ㄔㄨˋ","佔地":"ㄓㄢˋ ㄉㄧˋ","何不":"ㄏㄜˊ ㄅㄨˋ","何處":"ㄏㄜˊ ㄔㄨˋ","作曲":"ㄗㄨㄛˋ ㄑㄩˇ","作曲家":"ㄗㄨㄛˋ ㄑㄩˇ ㄐㄧㄚ","作為":"ㄗㄨㄛˋ ㄨㄟˊ","你們":"ㄋㄧˇ ㄇㄣˊ","佣金":"ㄩㄥ ㄐㄧㄣ","使得":"ㄕˇ ㄉㄜˊ","來不及":"ㄌㄞˊ ㄅㄨˋ ㄐㄧˊ","來個":"ㄌㄞˊ ㄍㄜ˙","例假日":"ㄌㄧˋ ㄐㄧㄚˋ ㄖˋ","例子":"ㄌㄧˋ ㄗ˙","供奉":"ㄍㄨㄥˋ ㄈㄥˋ","供應":"ㄍㄨㄥ ㄧㄥˋ","供給":"ㄍㄨㄥ ㄐㄧˇ","便宜":"ㄆㄧㄢˊ ㄧˊ","係數":"ㄒㄧˋ ㄕㄨˋ","係為":"ㄒㄧˋ ㄨㄟˊ","俄羅斯":"ㄜˋ ㄌㄨㄛˊ ㄙ","保留地":"ㄅㄠˇ ㄌㄧㄡˊ ㄉㄧˋ","倉儲":"ㄘㄤ ㄔㄨˊ","個個":"ㄍㄜˋ ㄍㄜ˙","個子":"ㄍㄜˋ ㄗ˙","個數":"ㄍㄜˋ ㄕㄨˋ","倍數":"ㄅㄟˋ ㄕㄨˋ","倒不如":"ㄉㄠˋ ㄅㄨˋ ㄖㄨˊ","倒在":"ㄉㄠˇ ㄗㄞˋ","倒是":"ㄉㄠˇ ㄕˋ","倒閉":"ㄉㄠˇ ㄅㄧˋ","倡導":"ㄔㄤˋ ㄉㄠˇ","倡議":"ㄔㄤˋ ㄧˋ","值得":"ㄓˊ ㄉㄜˊ","值得一提":"ㄓˊ ㄉㄜˊ ㄧ ㄊㄧˊ","假日":"ㄐㄧㄚˋ ㄖˋ","假期":"ㄐㄧㄚˋ ㄑㄧˊ","偏好":"ㄆㄧㄢ ㄏㄠˋ","偏遠地區":"ㄆㄧㄢ ㄩㄢˇ ㄉㄧˋ ㄑㄩ","做什麼":"ㄗㄨㄛˋ ㄕㄜˊ ㄇㄛˊ","做為":"ㄗㄨㄛˋ ㄨㄟˊ","偽造":"ㄨㄟˇ ㄗㄠˋ","傢伙":"ㄐㄧㄚ ㄏㄨㄛ","傳記":"ㄓㄨㄢˋ ㄐㄧˋ","傾倒":"ㄑㄧㄥ ㄉㄠˇ","傾斜":"ㄑㄧㄥ ㄒㄧㄝˊ","儘量":"ㄐㄧㄣˇ ㄌㄧㄤˋ","優勝":"ㄧㄡ ㄕㄥˋ","儲備":"ㄔㄨˊ ㄅㄟˋ","儲蓄":"ㄔㄨˊ ㄒㄩˋ","儲金":"ㄔㄨˊ ㄐㄧㄣ","元長":"ㄩㄢˊ ㄓㄤˇ","充分":"ㄔㄨㄥ ㄈㄣˋ","先睹為快":"ㄒㄧㄢ ㄉㄨˇ ㄨㄟˊ ㄎㄨㄞˋ","兔子":"ㄊㄨˋ ㄗ˙","內分泌":"ㄋㄟˋ ㄈㄣ ㄇㄧˋ","內地":"ㄋㄟˋ ㄉㄧˋ","內應":"ㄋㄟˋ ㄧㄥˋ","內陸":"ㄋㄟˋ ㄌㄨˋ","全數":"ㄑㄩㄢˊ ㄕㄨˋ","全校":"ㄑㄩㄢˊ ㄒㄧㄠˋ","全校師生":"ㄑㄩㄢˊ ㄒㄧㄠˋ ㄕ ㄕㄥ","兩個":"ㄌㄧㄤˇ ㄍㄜ˙","兩個人":"ㄌㄧㄤˇ ㄍㄜ˙ ㄖㄣˊ","兩個月":"ㄌㄧㄤˇ ㄍㄜ˙ ㄩㄝˋ","兩地":"ㄌㄧㄤˇ ㄉㄧˋ","八位數":"ㄅㄚ ㄨㄟˋ ㄕㄨˋ","公立學校":"ㄍㄨㄥ ㄌㄧˋ ㄒㄩㄝˊ ㄒㄧㄠˋ","公頃":"ㄍㄨㄥ ㄑㄧㄥˇ","六個":"ㄌㄧㄡˋ ㄍㄜ˙","六個月":"ㄌㄧㄡˋ ㄍㄜ˙ ㄩㄝˋ","六和":"ㄌㄧㄡˋ ㄏㄜˊ","共和":"ㄍㄨㄥˋ ㄏㄜˊ","共和國":"ㄍㄨㄥˋ ㄏㄜˊ ㄍㄨㄛˊ","共和黨":"ㄍㄨㄥˋ ㄏㄜˊ ㄉㄤˇ","共襄盛舉":"ㄍㄨㄥˋ ㄒㄧㄤ ㄕㄥˋ ㄐㄩˇ","其為":"ㄑㄧˊ ㄨㄟˊ","典藏":"ㄉㄧㄢˇ ㄘㄤˊ","再不":"ㄗㄞˋ ㄅㄨˋ","冒出":"ㄇㄠˋ ㄔㄨ","冒著":"ㄇㄠˋ ㄓㄜ˙","冒險":"ㄇㄠˋ ㄒㄧㄢˇ","冠狀動脈":"ㄍㄨㄢ ㄓㄨㄤˋ ㄉㄨㄥˋ ㄇㄛˋ","冷藏":"ㄌㄥˇ ㄘㄤˊ","出使":"ㄔㄨ ㄕˋ","出差":"ㄔㄨ ㄔㄞ","出生地":"ㄔㄨ ㄕㄥ ㄉㄧˋ","出籠":"ㄔㄨ ㄌㄨㄥˊ","出處":"ㄔㄨ ㄔㄨˋ","函授學校":"ㄏㄢˊ ㄕㄡˋ ㄒㄩㄝˊ ㄒㄧㄠˋ","函數":"ㄏㄢˊ ㄕㄨˋ","分子量":"ㄈㄣ ㄗˇ ㄌㄧㄤˋ","分散":"ㄈㄣ ㄙㄢˋ","分數":"ㄈㄣ ㄕㄨˋ","分泌":"ㄈㄣ ㄇㄧˋ","分泌物":"ㄈㄣ ㄇㄧˋ ㄨˋ","分為":"ㄈㄣ ㄨㄟˊ","分行":"ㄈㄣ ㄏㄤˊ","切實":"ㄑㄧㄝˋ ㄕˊ","切時":"ㄑㄧㄝˋ ㄕˊ","切結":"ㄑㄧㄝˋ ㄐㄧㄝˊ","切記":"ㄑㄧㄝˋ ㄐㄧˋ","列傳":"ㄌㄧㄝˋ ㄓㄨㄢˋ","列為":"ㄌㄧㄝˋ ㄨㄟˊ","到校":"ㄉㄠˋ ㄒㄧㄠˋ","到處":"ㄉㄠˋ ㄔㄨˋ","刻意":"ㄎㄜˋ ㄧˋ","刻板":"ㄎㄜˋ ㄅㄢˇ","則為":"ㄗㄜˊ ㄨㄟˊ","前傳":"ㄑㄧㄢˊ ㄓㄨㄢˋ","前為":"ㄑㄧㄢˊ ㄨㄟˊ","剎車":"ㄕㄚ ㄔㄜ","剖析":"ㄆㄡˇ ㄒㄧ","副會長":"ㄈㄨˋ ㄏㄨㄟˋ ㄓㄤˇ","副校長":"ㄈㄨˋ ㄒㄧㄠˋ ㄓㄤˇ","副董事長":"ㄈㄨˋ ㄉㄨㄥˇ ㄕˋ ㄓㄤˇ","副處長":"ㄈㄨˋ ㄔㄨˋ ㄓㄤˇ","副議長":"ㄈㄨˋ ㄧˋ ㄓㄤˇ","副院長":"ㄈㄨˋ ㄩㄢˋ ㄓㄤˇ","創傷":"ㄔㄨㄤ ㄕㄤ","創校":"ㄔㄨㄤˋ ㄒㄧㄠˋ","劑量":"ㄐㄧˋ ㄌㄧㄤˋ","力量":"ㄌㄧˋ ㄌㄧㄤˋ","加權指數":"ㄐㄧㄚ ㄑㄩㄢˊ ㄓˇ ㄕㄨˋ","加給":"ㄐㄧㄚ ㄐㄧˇ","勉強":"ㄇㄧㄢˇ ㄑㄧㄤˇ","動量":"ㄉㄨㄥˋ ㄌㄧㄤˋ","勝利":"ㄕㄥˋ ㄌㄧˋ","勝地":"ㄕㄥˋ ㄉㄧˋ","勝負":"ㄕㄥˋ ㄈㄨˋ","勝過":"ㄕㄥˋ ㄍㄨㄛˋ","包子":"ㄅㄠ ㄗ˙","包括":"ㄅㄠ ㄎㄨㄛˋ","化學反應":"ㄏㄨㄚˋ ㄒㄩㄝˊ ㄈㄢˇ ㄧㄥˋ","化為":"ㄏㄨㄚˋ ㄨㄟˊ","北地":"ㄅㄟˇ ㄉㄧˋ","北曲":"ㄅㄟˇ ㄑㄩˇ","北部地區":"ㄅㄟˇ ㄅㄨˋ ㄉㄧˋ ㄑㄩ","半倒":"ㄅㄢˋ ㄉㄠˇ","半數":"ㄅㄢˋ ㄕㄨˋ","協和":"ㄒㄧㄝˊ ㄏㄜˊ","協奏曲":"ㄒㄧㄝˊ ㄗㄡˋ ㄑㄩˇ","協調會":"ㄒㄧㄝˊ ㄉㄧㄠˋ ㄏㄨㄟˋ","南部地區":"ㄋㄢˊ ㄅㄨˋ ㄉㄧˋ ㄑㄩ","占卜":"ㄓㄢ ㄅㄨˇ","占星":"ㄓㄢ ㄒㄧㄥ","卡的":"ㄎㄚˇ ㄉㄧˋ","即刻":"ㄐㄧˊ ㄎㄜˋ","即為":"ㄐㄧˊ ㄨㄟˊ","即興":"ㄐㄧˊ ㄒㄧㄥˋ","卻不能":"ㄑㄩㄝˋ ㄅㄨˋ ㄋㄥˊ","原地":"ㄩㄢˊ ㄉㄧˋ","原為":"ㄩㄢˊ ㄨㄟˊ","原著":"ㄩㄢˊ ㄓㄨˋ","原處":"ㄩㄢˊ ㄔㄨˋ","厭惡":"ㄧㄢˋ ㄨˋ","去處":"ㄑㄩˋ ㄔㄨˋ","參數":"ㄘㄢ ㄕㄨˋ","參與":"ㄘㄢ ㄩˋ","反彈":"ㄈㄢˇ ㄊㄢˊ","反應":"ㄈㄢˇ ㄧㄥˋ","反應器":"ㄈㄢˇ ㄧㄥˋ ㄑㄧˋ","反省":"ㄈㄢˇ ㄒㄧㄥˇ","取勝":"ㄑㄩˇ ㄕㄥˋ","取得":"ㄑㄩˇ ㄉㄜˊ","受不了":"ㄕㄡˋ ㄅㄨˋ ㄌㄧㄠˇ","古典音樂":"ㄍㄨˇ ㄉㄧㄢˇ ㄧㄣ ㄩㄝˋ","古都":"ㄍㄨˇ ㄉㄨ","句子":"ㄐㄩˋ ㄗ˙","另為":"ㄌㄧㄥˋ ㄨㄟˊ","只得":"ㄓˇ ㄉㄜˊ","只為":"ㄓˇ ㄨㄟˊ","召喚":"ㄓㄠˋ ㄏㄨㄢˋ","召回":"ㄓㄠˋ ㄏㄨㄟˊ","召開":"ㄓㄠˋ ㄎㄞ","召開會議":"ㄓㄠˋ ㄎㄞ ㄏㄨㄟˋ ㄧˋ","召集":"ㄓㄠˋ ㄐㄧˊ","叮噹":"ㄉㄧㄥ ㄉㄤ","可不":"ㄎㄜˇ ㄅㄨˋ","可得":"ㄎㄜˇ ㄉㄜˊ","可惡":"ㄎㄜˇ ㄨˋ","可為":"ㄎㄜˇ ㄨㄟˊ","可見得":"ㄎㄜˇ ㄐㄧㄢˋ ㄉㄜˊ","台澎金馬":"ㄊㄞˊ ㄆㄥˊ ㄐㄧㄣ ㄇㄚˇ","台灣地區":"ㄊㄞˊ ㄨㄢ ㄉㄧˋ ㄑㄩ","台灣銀行":"ㄊㄞˊ ㄨㄢ ㄧㄣˊ ㄏㄤˊ","史高比耶":"ㄕˇ ㄍㄠ ㄅㄧˇ ㄧㄝˊ","司長":"ㄙ ㄓㄤˇ","各個":"ㄍㄜˋ ㄍㄜ˙","各地":"ㄍㄜˋ ㄉㄧˋ","各地區":"ㄍㄜˋ ㄉㄧˋ ㄑㄩ","各地方":"ㄍㄜˋ ㄉㄧˋ ㄈㄤ","各得":"ㄍㄜˋ ㄉㄜˊ","各校":"ㄍㄜˋ ㄒㄧㄠˋ","各為":"ㄍㄜˋ ㄨㄟˊ","各處":"ㄍㄜˋ ㄔㄨˋ","各行各業":"ㄍㄜˋ ㄏㄤˊ ㄍㄜˋ ㄧㄝˋ","各行業":"ㄍㄜˋ ㄏㄤˊ ㄧㄝˋ","同好":"ㄊㄨㄥˊ ㄏㄠˋ","同為":"ㄊㄨㄥˊ ㄨㄟˊ","同行":"ㄊㄨㄥˊ ㄏㄤˊ","名勝":"ㄇㄧㄥˊ ㄕㄥˋ","名曲":"ㄇㄧㄥˊ ㄑㄩˇ","名為":"ㄇㄧㄥˊ ㄨㄟˊ","名著":"ㄇㄧㄥˊ ㄓㄨˋ","向量":"ㄒㄧㄤˋ ㄌㄧㄤˋ","含量":"ㄏㄢˊ ㄌㄧㄤˋ","呼應":"ㄏㄨ ㄧㄥˋ","呼號":"ㄏㄨ ㄏㄠˊ","咀嚼":"ㄐㄩˇ ㄐㄩㄝˊ","和尚":"ㄏㄜˊ ㄕㄤˋ","和平":"ㄏㄜˊ ㄆㄧㄥˊ","和平區":"ㄏㄜˊ ㄆㄧㄥˊ ㄑㄩ","和平東路":"ㄏㄜˊ ㄆㄧㄥˊ ㄉㄨㄥ ㄌㄨˋ","和平街":"ㄏㄜˊ ㄆㄧㄥˊ ㄐㄧㄝ","和平西路":"ㄏㄜˊ ㄆㄧㄥˊ ㄒㄧ ㄌㄨˋ","和平路":"ㄏㄜˊ ㄆㄧㄥˊ ㄌㄨˋ","和春":"ㄏㄜˊ ㄔㄨㄣ","和村":"ㄏㄜˊ ㄘㄨㄣ","和美":"ㄏㄜˊ ㄇㄟˇ","和解":"ㄏㄜˊ ㄐㄧㄝˇ","和諧":"ㄏㄜˊ ㄒㄧㄝˊ","和風":"ㄏㄜˊ ㄈㄥ","咱們":"ㄗㄢˊ ㄇㄣ˙","咽喉":"ㄧㄢ ㄏㄡˊ","品行":"ㄆㄧㄣˇ ㄒㄧㄥˋ","哈囉":"ㄏㄚ ㄌㄨㄛˊ","哪個":"ㄋㄚˇ ㄍㄜ˙","哪個人":"ㄋㄚˇ ㄍㄜ˙ ㄖㄣˊ","哪兒":"ㄋㄚˇ ㄦ","唐朝":"ㄊㄤˊ ㄔㄠˊ","商業銀行":"ㄕㄤ ㄧㄝˋ ㄧㄣˊ ㄏㄤˊ","商行":"ㄕㄤ ㄏㄤˊ","問卷":"ㄨㄣˋ ㄐㄩㄢˋ","問卷調查":"ㄨㄣˋ ㄐㄩㄢˋ ㄉㄧㄠˋ ㄔㄚˊ","啟聰學校":"ㄑㄧˇ ㄘㄨㄥ ㄒㄩㄝˊ ㄒㄧㄠˋ","啦啦隊":"ㄌㄚ ㄌㄚ ㄉㄨㄟˋ","喇叭":"ㄌㄚˇ ㄅㄚ","喜好":"ㄒㄧˇ ㄏㄠˋ","喝采":"ㄏㄜˋ ㄘㄞˇ","喪失":"ㄙㄤˋ ㄕ","喪生":"ㄙㄤˋ ㄕㄥ","單曲":"ㄉㄢ ㄑㄩˇ","單調":"ㄉㄢ ㄉㄧㄠˋ","嗜好":"ㄕˋ ㄏㄠˋ","嘔吐":"ㄡˇ ㄊㄨˋ","器材行":"ㄑㄧˋ ㄘㄞˊ ㄏㄤˊ","器械":"ㄑㄧˋ ㄒㄧㄝˋ","嚮導":"ㄒㄧㄤˋ ㄉㄠˇ","嚮往":"ㄒㄧㄤˋ ㄨㄤˇ","嚴禁":"ㄧㄢˊ ㄐㄧㄣˋ","四個":"ㄙˋ ㄍㄜ˙","四個人":"ㄙˋ ㄍㄜ˙ ㄖㄣˊ","四個月":"ㄙˋ ㄍㄜ˙ ㄩㄝˋ","四處":"ㄙˋ ㄔㄨˋ","四重奏":"ㄙˋ ㄔㄨㄥˊ ㄗㄡˋ","回應":"ㄏㄨㄟˊ ㄧㄥˋ","因應":"ㄧㄣ ㄧㄥˋ","因應之道":"ㄧㄣ ㄧㄥˋ ㄓ ㄉㄠˋ","國定假日":"ㄍㄨㄛˊ ㄉㄧㄥˋ ㄐㄧㄚˋ ㄖˋ","國樂":"ㄍㄨㄛˊ ㄩㄝˋ","國樂團":"ㄍㄨㄛˊ ㄩㄝˋ ㄊㄨㄢˊ","國民學校":"ㄍㄨㄛˊ ㄇㄧㄣˊ ㄒㄩㄝˊ ㄒㄧㄠˋ","國民所得":"ㄍㄨㄛˊ ㄇㄧㄣˊ ㄙㄨㄛˇ ㄉㄜˊ","國防部長":"ㄍㄨㄛˊ ㄈㄤˊ ㄅㄨˋ ㄓㄤˇ","國際經濟":"ㄍㄨㄛˊ ㄐㄧˋ ㄐㄧㄥ ㄐㄧˋ","園地":"ㄩㄢˊ ㄉㄧˋ","園長":"ㄩㄢˊ ㄓㄤˇ","團長":"ㄊㄨㄢˊ ㄓㄤˇ","土地":"ㄊㄨˇ ㄉㄧˋ","土地公":"ㄊㄨˇ ㄉㄧˋ ㄍㄨㄥ","土地資源":"ㄊㄨˇ ㄉㄧˋ ㄗ ㄩㄢˊ","土地銀行":"ㄊㄨˇ ㄉㄧˋ ㄧㄣˊ ㄏㄤˊ","在地":"ㄗㄞˋ ㄉㄧˋ","在校":"ㄗㄞˋ ㄒㄧㄠˋ","在校生":"ㄗㄞˋ ㄒㄧㄠˋ ㄕㄥ","在為":"ㄗㄞˋ ㄨㄟˊ","地上":"ㄉㄧˋ ㄕㄤˋ","地下":"ㄉㄧˋ ㄒㄧㄚˋ","地下室":"ㄉㄧˋ ㄒㄧㄚˋ ㄕˋ","地下水":"ㄉㄧˋ ㄒㄧㄚˋ ㄕㄨㄟˇ","地中海":"ㄉㄧˋ ㄓㄨㄥ ㄏㄞˇ","地主":"ㄉㄧˋ ㄓㄨˇ","地位":"ㄉㄧˋ ㄨㄟˋ","地價":"ㄉㄧˋ ㄐㄧㄚˋ","地價稅":"ㄉㄧˋ ㄐㄧㄚˋ ㄕㄨㄟˋ","地利":"ㄉㄧˋ ㄌㄧˋ","地勢":"ㄉㄧˋ ㄕˋ","地區":"ㄉㄧˋ ㄑㄩ","地區性":"ㄉㄧˋ ㄑㄩ ㄒㄧㄥˋ","地名":"ㄉㄧˋ ㄇㄧㄥˊ","地圖":"ㄉㄧˋ ㄊㄨˊ","地址":"ㄉㄧˋ ㄓˇ","地域":"ㄉㄧˋ ㄩˋ","地層":"ㄉㄧˋ ㄘㄥˊ","地層下陷":"ㄉㄧˋ ㄘㄥˊ ㄒㄧㄚˋ ㄒㄧㄢˋ","地帶":"ㄉㄧˋ ㄉㄞˋ","地平線":"ㄉㄧˋ ㄆㄧㄥˊ ㄒㄧㄢˋ","地形":"ㄉㄧˋ ㄒㄧㄥˊ","地形圖":"ㄉㄧˋ ㄒㄧㄥˊ ㄊㄨˊ","地政":"ㄉㄧˋ ㄓㄥˋ","地方":"ㄉㄧˋ ㄈㄤ","地方政府":"ㄉㄧˋ ㄈㄤ ㄓㄥˋ ㄈㄨˇ","地方法院":"ㄉㄧˋ ㄈㄤ ㄈㄚˇ ㄩㄢˋ","地方稅":"ㄉㄧˋ ㄈㄤ ㄕㄨㄟˋ","地方自治":"ㄉㄧˋ ㄈㄤ ㄗˋ ㄓˋ","地板":"ㄉㄧˋ ㄅㄢˇ","地步":"ㄉㄧˋ ㄅㄨˋ","地段":"ㄉㄧˋ ㄉㄨㄢˋ","地毯":"ㄉㄧˋ ㄊㄢˇ","地獄":"ㄉㄧˋ ㄩˋ","地球":"ㄉㄧˋ ㄑㄧㄡˊ","地球科學":"ㄉㄧˋ ㄑㄧㄡˊ ㄎㄜ ㄒㄩㄝˊ","地理":"ㄉㄧˋ ㄌㄧˇ","地理位置":"ㄉㄧˋ ㄌㄧˇ ㄨㄟˋ ㄓˋ","地理學":"ㄉㄧˋ ㄌㄧˇ ㄒㄩㄝˊ","地理環境":"ㄉㄧˋ ㄌㄧˇ ㄏㄨㄢˊ ㄐㄧㄥˋ","地產":"ㄉㄧˋ ㄔㄢˇ","地盤":"ㄉㄧˋ ㄆㄢˊ","地磚":"ㄉㄧˋ ㄓㄨㄢ","地籍圖":"ㄉㄧˋ ㄐㄧˊ ㄊㄨˊ","地處":"ㄉㄧˋ ㄔㄨˇ","地表":"ㄉㄧˋ ㄅㄧㄠˇ","地質":"ㄉㄧˋ ㄓˊ","地質學":"ㄉㄧˋ ㄓˊ ㄒㄩㄝˊ","地道":"ㄉㄧˋ ㄉㄠˋ","地鐵":"ㄉㄧˋ ㄊㄧㄝˇ","地雷":"ㄉㄧˋ ㄌㄟˊ","地震":"ㄉㄧˋ ㄓㄣˋ","地面":"ㄉㄧˋ ㄇㄧㄢˋ","地點":"ㄉㄧˋ ㄉㄧㄢˇ","坡地":"ㄆㄛ ㄉㄧˋ","垃圾":"ㄌㄜˋ ㄙㄜˋ","垃圾場":"ㄌㄜˋ ㄙㄜˋ ㄔㄤˇ","執著":"ㄓˊ ㄓㄨㄛˊ","執行長":"ㄓˊ ㄒㄧㄥˊ ㄓㄤˇ","培亞":"ㄆㄟˊ ㄧㄚˋ","基地":"ㄐㄧ ㄉㄧˋ","場地":"ㄔㄤˇ ㄉㄧˋ","塔什干":"ㄊㄚˇ ㄕˊ ㄍㄢˋ","塞拉耶佛":"ㄙㄞˋ ㄌㄚ ㄧㄝ ㄈㄛˊ","增長":"ㄗㄥ ㄓㄤˇ","外交部長":"ㄨㄞˋ ㄐㄧㄠ ㄅㄨˋ ㄓㄤˇ","外傳":"ㄨㄞˋ ㄓㄨㄢˋ","外地":"ㄨㄞˋ ㄉㄧˋ","外長":"ㄨㄞˋ ㄓㄤˇ","多數":"ㄉㄨㄛ ㄕㄨˋ","多數人":"ㄉㄨㄛ ㄕㄨˋ ㄖㄣˊ","多為":"ㄉㄨㄛ ㄨㄟˊ","多相":"ㄉㄨㄛ ㄒㄧㄤˋ","多重":"ㄉㄨㄛ ㄔㄨㄥˊ","多麼":"ㄉㄨㄛˊ ㄇㄛ˙","大乘":"ㄉㄚˋ ㄕㄥˋ","大勝":"ㄉㄚˋ ㄕㄥˋ","大地":"ㄉㄚˋ ㄉㄧˋ","大多數":"ㄉㄚˋ ㄉㄨㄛ ㄕㄨˋ","大將":"ㄉㄚˋ ㄐㄧㄤˋ","大專院校":"ㄉㄚˋ ㄓㄨㄢ ㄩㄢˋ ㄒㄧㄠˋ","大為":"ㄉㄚˋ ㄨㄟˊ","大肚":"ㄉㄚˋ ㄉㄨˋ","大部分":"ㄉㄚˋ ㄅㄨˋ ㄈㄣˋ","大都會":"ㄉㄚˋ ㄉㄨ ㄏㄨㄟˋ","大量":"ㄉㄚˋ ㄌㄧㄤˋ","大陸":"ㄉㄚˋ ㄌㄨˋ","大陸政策":"ㄉㄚˋ ㄌㄨˋ ㄓㄥˋ ㄘㄜˋ","天地":"ㄊㄧㄢ ㄉㄧˋ","天數":"ㄊㄧㄢ ㄕㄨˋ","天秤座":"ㄊㄧㄢ ㄔㄥˋ ㄗㄨㄛˋ","央行":"ㄧㄤ ㄏㄤˊ","失地":"ㄕ ㄉㄧˋ","奏鳴曲":"ㄗㄡˋ ㄇㄧㄥˊ ㄑㄩˇ","奧地利":"ㄠˋ ㄉㄧˋ ㄌㄧˋ","奪得":"ㄉㄨㄛˊ ㄉㄜˊ","女孩子":"ㄋㄩˇ ㄏㄞˊ ㄗ˙","好不":"ㄏㄠˇ ㄅㄨˋ","好不好":"ㄏㄠˇ ㄅㄨˋ ㄏㄠˇ","好不容易":"ㄏㄠˇ ㄅㄨˋ ㄖㄨㄥˊ ㄧˋ","好奇":"ㄏㄠˋ ㄑㄧˊ","好奇心":"ㄏㄠˋ ㄑㄧˊ ㄒㄧㄣ","好學":"ㄏㄠˋ ㄒㄩㄝˊ","好幾個":"ㄏㄠˇ ㄐㄧˇ ㄍㄜ˙","好萊塢":"ㄏㄠˇ ㄌㄞˊ ㄨ","好處":"ㄏㄠˇ ㄔㄨˋ","妊娠":"ㄖㄣˋ ㄓㄣˋ","妥當":"ㄊㄨㄛˇ ㄉㄤˋ","妨害":"ㄈㄤˊ ㄏㄞˋ","妨礙":"ㄈㄤˊ ㄞˋ","妳們":"ㄋㄧˇ ㄇㄣˊ","委員長":"ㄨㄟˇ ㄩㄢˊ ㄓㄤˇ","威盛":"ㄨㄟ ㄕㄥˋ","字數":"ㄗˋ ㄕㄨˋ","孩子":"ㄏㄞˊ ㄗ˙","學校":"ㄒㄩㄝˊ ㄒㄧㄠˋ","學長":"ㄒㄩㄝˊ ㄓㄤˇ","安和":"ㄢ ㄏㄜˊ","安和路":"ㄢ ㄏㄜˊ ㄌㄨˋ","安娜":"ㄢ ㄋㄨㄛˊ","宏都拉斯":"ㄏㄨㄥˊ ㄉㄨ ㄌㄚ ㄙ","定為":"ㄉㄧㄥˋ ㄨㄟˊ","定量":"ㄉㄧㄥˋ ㄌㄧㄤˋ","宮調":"ㄍㄨㄥ ㄉㄧㄠˋ","家和":"ㄐㄧㄚ ㄏㄜˊ","家畜":"ㄐㄧㄚ ㄔㄨˋ","家長":"ㄐㄧㄚ ㄓㄤˇ","家長會":"ㄐㄧㄚ ㄓㄤˇ ㄏㄨㄟˋ","容量":"ㄖㄨㄥˊ ㄌㄧㄤˋ","密切":"ㄇㄧˋ ㄑㄧㄝˋ","寒假":"ㄏㄢˊ ㄐㄧㄚˋ","實地":"ㄕˊ ㄉㄧˋ","實為":"ㄕˊ ㄨㄟˊ","實相":"ㄕˊ ㄒㄧㄤˋ","將為":"ㄐㄧㄤ ㄨㄟˊ","將相":"ㄐㄧㄤˋ ㄒㄧㄤˋ","將領":"ㄐㄧㄤˋ ㄌㄧㄥˇ","專校":"ㄓㄨㄢ ㄒㄧㄠˋ","專科學校":"ㄓㄨㄢ ㄎㄜ ㄒㄩㄝˊ ㄒㄧㄠˋ","對不起":"ㄉㄨㄟˋ ㄅㄨˋ ㄑㄧˇ","對應":"ㄉㄨㄟˋ ㄧㄥˋ","對數":"ㄉㄨㄟˋ ㄕㄨˋ","對稱":"ㄉㄨㄟˋ ㄔㄣˋ","小傳":"ㄒㄧㄠˇ ㄓㄨㄢˋ","小天地":"ㄒㄧㄠˇ ㄊㄧㄢ ㄉㄧˋ","小孩子":"ㄒㄧㄠˇ ㄏㄞˊ ㄗ˙","少女":"ㄕㄠˋ ㄋㄩˇ","少年":"ㄕㄠˋ ㄋㄧㄢˊ","少數":"ㄕㄠˇ ㄕㄨˋ","少數民族":"ㄕㄠˇ ㄕㄨˋ ㄇㄧㄣˊ ㄗㄨˊ","少林":"ㄕㄠˋ ㄌㄧㄣˊ","少爺":"ㄕㄠˋ ㄧㄝˊ","少量":"ㄕㄠˇ ㄌㄧㄤˋ","就不能":"ㄐㄧㄡˋ ㄅㄨˋ ㄋㄥˊ","就和":"ㄐㄧㄡˋ ㄏㄜˊ","就地":"ㄐㄧㄡˋ ㄉㄧˋ","就得":"ㄐㄧㄡˋ ㄉㄟˇ","尼柯西亞":"ㄋㄧˊ ㄎㄜ ㄒㄧ ㄧㄚˋ","尾盤":"ㄨㄟˇ ㄆㄢˊ","局長":"ㄐㄩˊ ㄓㄤˇ","屋子":"ㄨ ㄗ˙","山地":"ㄕㄢ ㄉㄧˋ","山坡地":"ㄕㄢ ㄆㄛ ㄉㄧˋ","崑曲":"ㄎㄨㄣ ㄑㄩˇ","嵌入":"ㄑㄧㄢ ㄖㄨˋ","工地":"ㄍㄨㄥ ㄉㄧˋ","工程處":"ㄍㄨㄥ ㄔㄥˊ ㄔㄨˋ","差不多":"ㄔㄚ ㄅㄨˋ ㄉㄨㄛ","巴士地":"ㄅㄚ ㄕˋ ㄉㄧˋ","市場調查":"ㄕˋ ㄔㄤˇ ㄉㄧㄠˋ ㄔㄚˊ","市長":"ㄕˋ ㄓㄤˇ","帆船":"ㄈㄢˊ ㄔㄨㄢˊ","帕里喀":"ㄆㄚˋ ㄌㄧˇ ㄎㄚ","師長":"ㄕ ㄓㄤˇ","常數":"ㄔㄤˊ ㄕㄨˋ","帽子":"ㄇㄠˋ ㄗ˙","平和":"ㄆㄧㄥˊ ㄏㄜˊ","平地":"ㄆㄧㄥˊ ㄉㄧˋ","平均數":"ㄆㄧㄥˊ ㄐㄩㄣ ㄕㄨˋ","平溪":"ㄆㄧㄥˊ ㄑㄧ","年少":"ㄋㄧㄢˊ ㄕㄠˋ","年長":"ㄋㄧㄢˊ ㄓㄤˇ","幹嗎":"ㄍㄢˋ ㄇㄚˇ","幹嘛":"ㄍㄢˋ ㄇㄚˊ","幾乎":"ㄐㄧ ㄏㄨ","幾乎是":"ㄐㄧ ㄏㄨ ㄕˋ","幾個":"ㄐㄧˇ ㄍㄜ˙","幾個人":"ㄐㄧˇ ㄍㄜ˙ ㄖㄣˊ","幾個月":"ㄐㄧˇ ㄍㄜ˙ ㄩㄝˋ","店舖":"ㄉㄧㄢˋ ㄆㄨˋ","店長":"ㄉㄧㄢˋ ㄓㄤˇ","度假":"ㄉㄨˋ ㄐㄧㄚˋ","庫存量":"ㄎㄨˋ ㄘㄨㄣˊ ㄌㄧㄤˋ","庫藏":"ㄎㄨˋ ㄘㄤˊ","廁所":"ㄘㄜˋ ㄙㄨㄛˇ","廣播":"ㄍㄨㄤˇ ㄅㄛ","廣播公司":"ㄍㄨㄤˇ ㄅㄛ ㄍㄨㄥ ㄙ","廣播節目":"ㄍㄨㄤˇ ㄅㄛ ㄐㄧㄝˊ ㄇㄨˋ","廣播電台":"ㄍㄨㄤˇ ㄅㄛ ㄉㄧㄢˋ ㄊㄞˊ","廣播電視":"ㄍㄨㄤˇ ㄅㄛ ㄉㄧㄢˋ ㄕˋ","廳長":"ㄊㄧㄥ ㄓㄤˇ","建材行":"ㄐㄧㄢˋ ㄘㄞˊ ㄏㄤˊ","弦樂":"ㄒㄧㄢˊ ㄩㄝˋ","張數":"ㄓㄤ ㄕㄨˋ","強制":"ㄑㄧㄤˇ ㄓˋ","強制執行":"ㄑㄧㄤˇ ㄓˋ ㄓˊ ㄒㄧㄥˊ","強調":"ㄑㄧㄤˊ ㄉㄧㄠˋ","彈劾":"ㄊㄢˊ ㄏㄜˊ","彈彈":"ㄊㄢˊ ㄊㄢˊ","彈性":"ㄊㄢˊ ㄒㄧㄥˋ","彈簧":"ㄊㄢˊ ㄏㄨㄤˊ","影子":"ㄧㄥˇ ㄗ˙","彷彿":"ㄈㄤˇ ㄈㄨˊ","彼得":"ㄅㄧˇ ㄉㄜˊ","待在":"ㄉㄞ ㄗㄞˋ","很長":"ㄏㄣˇ ㄓㄤˇ","得不到":"ㄉㄜˊ ㄅㄨˊ ㄉㄠˋ","得了":"ㄉㄜˊ ㄌㄜ˙","得以":"ㄉㄜˊ ㄧˇ","得免":"ㄉㄜˊ ㄇㄧㄢˇ","得分":"ㄉㄜˊ ㄈㄣ","得到":"ㄉㄜˊ ㄉㄠˋ","得力":"ㄉㄜˊ ㄌㄧˋ","得勝":"ㄉㄜˊ ㄕㄥˋ","得失":"ㄉㄜˊ ㄕ","得意":"ㄉㄜˊ ㄧˋ","得救":"ㄉㄜˊ ㄐㄧㄡˋ","得於":"ㄉㄜˊ ㄩˊ","得獎":"ㄉㄜˊ ㄐㄧㄤˇ","得獎人":"ㄉㄜˊ ㄐㄧㄤˇ ㄖㄣˊ","得獎者":"ㄉㄜˊ ㄐㄧㄤˇ ㄓㄜˇ","得知":"ㄉㄜˊ ㄓ","得罪":"ㄉㄜˊ ㄗㄨㄟˋ","得與":"ㄉㄜˊ ㄩˇ","得點":"ㄉㄜˊ ㄉㄧㄢˇ","從容":"ㄘㄨㄥ ㄖㄨㄥˊ","從而":"ㄗㄨㄥˋ ㄦˊ","從頭到尾":"ㄘㄨㄥˊ ㄊㄡˊ ㄉㄠˋ ㄨㄟˇ","微量":"ㄨㄟˊ ㄌㄧㄤˋ","徵召":"ㄓㄥ ㄓㄠˋ","德興":"ㄉㄜˊ ㄒㄧㄥˋ","德行":"ㄉㄜˊ ㄒㄧㄥˋ","心地":"ㄒㄧㄣ ㄉㄧˋ","心律不整":"ㄒㄧㄣ ㄌㄩˋ ㄅㄨˋ ㄓㄥˇ","心得":"ㄒㄧㄣ ㄉㄜˊ","心肌梗塞":"ㄒㄧㄣ ㄐㄧ ㄍㄥˇ ㄙㄜˋ","怎麼":"ㄗㄜˇ ㄇㄛˊ","怎麼回事":"ㄗㄜˇ ㄇㄛˊ ㄏㄨㄟˊ ㄕˋ","怎麼會":"ㄗㄜˇ ㄇㄛˊ ㄏㄨㄟˋ","怎麼樣":"ㄗㄜˇ ㄇㄛˊ ㄧㄤˋ","怎麼說":"ㄗㄜˇ ㄇㄛˊ ㄕㄨㄛ","怎麼辦":"ㄗㄜˇ ㄇㄛˊ ㄅㄢˋ","急難":"ㄐㄧˊ ㄋㄢˋ","性行為":"ㄒㄧㄥˋ ㄒㄧㄥˊ ㄨㄟˊ","恐嚇":"ㄎㄨㄥˇ ㄏㄜˋ","恰當":"ㄑㄧㄚˋ ㄉㄤˋ","悄悄":"ㄑㄧㄠ ㄑㄧㄠ","悄悄話":"ㄑㄧㄠ ㄑㄧㄠ ㄏㄨㄚˋ","悍將":"ㄏㄢˋ ㄐㄧㄤˋ","您們":"ㄋㄧㄣˊ ㄇㄣˊ","惠賜":"ㄏㄨㄟˋ ㄙˋ","意見調查":"ㄧˋ ㄐㄧㄢˋ ㄉㄧㄠˋ ㄔㄚˊ","愛好":"ㄞˋ ㄏㄠˋ","愛好者":"ㄞˋ ㄏㄠˋ ㄓㄜˇ","愛樂":"ㄞˋ ㄩㄝˋ","感冒":"ㄍㄢˇ ㄇㄠˋ","感慨":"ㄍㄢˇ ㄎㄞˋ","感應":"ㄍㄢˇ ㄧㄥˋ","感興趣":"ㄍㄢˇ ㄒㄧㄥˋ ㄑㄩˋ","慈濟":"ㄘˊ ㄐㄧˋ","憲政改革":"ㄒㄧㄢˋ ㄓㄥˋ ㄍㄞˇ ㄍㄜˊ","應付":"ㄧㄥˋ ㄈㄨˋ","應加":"ㄧㄥˋ ㄐㄧㄚ","應可":"ㄧㄥˋ ㄎㄜˇ","應對":"ㄧㄥˋ ㄉㄨㄟˋ","應屆":"ㄧㄥˋ ㄐㄧㄝˋ","應徵":"ㄧㄥˋ ㄓㄥ","應援":"ㄧㄥˋ ㄩㄢˊ","應用":"ㄧㄥˋ ㄩㄥˋ","應用在":"ㄧㄥˋ ㄩㄥˋ ㄗㄞˋ","應用技術":"ㄧㄥˋ ㄩㄥˋ ㄐㄧˋ ㄕㄨˋ","應用於":"ㄧㄥˋ ㄩㄥˋ ㄩˊ","應用科學":"ㄧㄥˋ ㄩㄥˋ ㄎㄜ ㄒㄩㄝˊ","應用軟體":"ㄧㄥˋ ㄩㄥˋ ㄖㄨㄢˇ ㄊㄧˇ","應考":"ㄧㄥˋ ㄎㄠˇ","應聘":"ㄧㄥˋ ㄆㄧㄣˋ","應許":"ㄧㄥˋ ㄒㄩˇ","應試":"ㄧㄥˋ ㄕˋ","應變":"ㄧㄥˋ ㄅㄧㄢˋ","應選":"ㄧㄥˋ ㄒㄩㄢˇ","應邀":"ㄧㄥˋ ㄧㄠ","懿旨":"ㄧˋ ㄓˇ","成交量":"ㄔㄥˊ ㄐㄧㄠ ㄌㄧㄤˋ","成分":"ㄔㄥˊ ㄈㄣˋ","成數":"ㄔㄥˊ ㄕㄨˋ","成為":"ㄔㄥˊ ㄨㄟˊ","成都":"ㄔㄥˊ ㄉㄨ","成長":"ㄔㄥˊ ㄓㄤˇ","成長率":"ㄔㄥˊ ㄓㄤˇ ㄌㄩˋ","我不能":"ㄨㄛˇ ㄅㄨˋ ㄋㄥˊ","我們":"ㄨㄛˇ ㄇㄣˊ","我認為":"ㄨㄛˇ ㄖㄣˋ ㄨㄟˊ","我還":"ㄨㄛˇ ㄏㄞˊ","我還是":"ㄨㄛˇ ㄏㄞˊ ㄕˋ","我還有":"ㄨㄛˇ ㄏㄞˊ ㄧㄡˇ","我還沒":"ㄨㄛˇ ㄏㄞˊ ㄇㄟˊ","截然不同":"ㄐㄧㄝˊ ㄖㄢˊ ㄅㄨˋ ㄊㄨㄥˊ","戰勝":"ㄓㄢˋ ㄕㄥˋ","戰將":"ㄓㄢˋ ㄐㄧㄤˋ","戲曲":"ㄒㄧˋ ㄑㄩˇ","房地":"ㄈㄤˊ ㄉㄧˋ","房地產":"ㄈㄤˊ ㄉㄧˋ ㄔㄢˇ","房子":"ㄈㄤˊ ㄗ˙","所在地":"ㄙㄨㄛˇ ㄗㄞˋ ㄉㄧˋ","所得":"ㄙㄨㄛˇ ㄉㄜˊ","所得稅":"ㄙㄨㄛˇ ㄉㄜˊ ㄕㄨㄟˋ","所為":"ㄙㄨㄛˇ ㄨㄟˊ","所長":"ㄙㄨㄛˇ ㄓㄤˇ","手相":"ㄕㄡˇ ㄒㄧㄤˋ","手臂":"ㄕㄡˇ ㄅㄟˋ","才不":"ㄘㄞˊ ㄅㄨˋ","才得":"ㄘㄞˊ ㄉㄜˊ","打個":"ㄉㄚˇ ㄍㄜ˙","打倒":"ㄉㄚˇ ㄉㄠˇ","找個":"ㄓㄠˇ ㄍㄜ˙","投降":"ㄊㄡˊ ㄒㄧㄤˊ","拂拭":"ㄈㄨˊ ㄕˋ","指數":"ㄓˇ ㄕㄨˋ","指為":"ㄓˇ ㄨㄟˊ","挑戰":"ㄊㄧㄠˇ ㄓㄢˋ","捨不得":"ㄕㄜˇ ㄅㄨˋ ㄉㄜˊ","排放量":"ㄆㄞˊ ㄈㄤˋ ㄌㄧㄤˋ","排氣量":"ㄆㄞˊ ㄑㄧˋ ㄌㄧㄤˋ","排行":"ㄆㄞˊ ㄏㄤˊ","排行榜":"ㄆㄞˊ ㄏㄤˊ ㄅㄤˇ","掙扎":"ㄓㄥ ㄓㄚˊ","探長":"ㄊㄢ ㄓㄤˇ","接地":"ㄐㄧㄝ ㄉㄧˋ","提倡":"ㄊㄧˊ ㄔㄤˋ","插曲":"ㄔㄚ ㄑㄩˇ","換個":"ㄏㄨㄢˋ ㄍㄜ˙","換行":"ㄏㄨㄢˋ ㄏㄤˊ","揭露":"ㄐㄧㄝ ㄌㄡˋ","摘錄":"ㄓㄜˊ ㄌㄨˋ","擅場":"ㄕㄢˋ ㄔㄤˊ","擊中":"ㄐㄧˊ ㄓㄨㄥˋ","操縱":"ㄘㄠ ㄗㄨㄥˋ","操行成績":"ㄘㄠ ㄒㄧㄥˋ ㄔㄥˊ ㄐㄧ","據了解":"ㄐㄩˋ ㄌㄧㄠˇ ㄐㄧㄝˇ","擲地":"ㄓˊ ㄉㄧˋ","擴散":"ㄎㄨㄛˋ ㄙㄢˋ","支應":"ㄓ ㄧㄥˋ","收藏":"ㄕㄡ ㄘㄤˊ","改為":"ㄍㄞˇ ㄨㄟˊ","改革":"ㄍㄞˇ ㄍㄜˊ","放假":"ㄈㄤˋ ㄐㄧㄚˋ","效應":"ㄒㄧㄠˋ ㄧㄥˋ","救濟":"ㄐㄧㄡˋ ㄐㄧˋ","救難":"ㄐㄧㄡˋ ㄋㄢˋ","教務處":"ㄐㄧㄠˋ ㄨˋ ㄔㄨˋ","教務長":"ㄐㄧㄠˋ ㄨˋ ㄓㄤˇ","教學":"ㄐㄧㄠ ㄒㄩㄝˊ","教學內容":"ㄐㄧㄠ ㄒㄩㄝˊ ㄋㄟˋ ㄖㄨㄥˊ","教學法":"ㄐㄧㄠ ㄒㄩㄝˊ ㄈㄚˇ","教導":"ㄐㄧㄠ ㄉㄠˇ","教授":"ㄐㄧㄠ ㄕㄡˋ","教教":"ㄐㄧㄠ ㄐㄧㄠ","教法":"ㄐㄧㄠ ㄈㄚˇ","教研":"ㄐㄧㄠ ㄧㄢˊ","教育部長":"ㄐㄧㄠˋ ㄩˋ ㄅㄨˋ ㄓㄤˇ","散射":"ㄙㄢˋ ㄕㄜˋ","散布":"ㄙㄢˋ ㄅㄨˋ","散播":"ㄙㄢˋ ㄅㄛˋ","散會":"ㄙㄢˋ ㄏㄨㄟˋ","散步":"ㄙㄢˋ ㄅㄨˋ","散熱":"ㄙㄢˋ ㄖㄜˋ","散發":"ㄙㄢˋ ㄈㄚ","整個":"ㄓㄥˇ ㄍㄜ˙","整地":"ㄓㄥˇ ㄉㄧˋ","整數":"ㄓㄥˇ ㄕㄨˋ","數不清":"ㄕㄨˇ ㄅㄨˋ ㄑㄧㄥ","數位":"ㄕㄨˋ ㄨㄟˋ","數值":"ㄕㄨˋ ㄓˊ","數十":"ㄕㄨˋ ㄕˊ","數千":"ㄕㄨˋ ㄑㄧㄢ","數名":"ㄕㄨˋ ㄇㄧㄥˊ","數字":"ㄕㄨˋ ㄗˋ","數學":"ㄕㄨˋ ㄒㄩㄝˊ","數學科":"ㄕㄨˋ ㄒㄩㄝˊ ㄎㄜ","數學系":"ㄕㄨˋ ㄒㄩㄝˊ ㄒㄧˋ","數據":"ㄕㄨˋ ㄐㄩˋ","數據機":"ㄕㄨˋ ㄐㄩˋ ㄐㄧ","數日":"ㄕㄨˋ ㄖˋ","數次":"ㄕㄨˋ ㄘˋ","數理":"ㄕㄨˋ ㄌㄧˇ","數百":"ㄕㄨˋ ㄅㄞˇ","數目":"ㄕㄨˋ ㄇㄨˋ","數量":"ㄕㄨˋ ㄌㄧㄤˋ","數額":"ㄕㄨˋ ㄜˊ","文具行":"ㄨㄣˊ ㄐㄩˋ ㄏㄤˊ","新一代":"ㄒㄧㄣ ㄧˊ ㄉㄞˋ","新天地":"ㄒㄧㄣ ㄊㄧㄢ ㄉㄧˋ","旋風":"ㄒㄩㄢˋ ㄈㄥ","日子":"ㄖˋ ㄗ˙","日數":"ㄖˋ ㄕㄨˋ","旺盛":"ㄨㄤˋ ㄕㄥˋ","昏倒":"ㄏㄨㄣ ㄉㄠˇ","星子":"ㄒㄧㄥ ㄗ˙","昭和":"ㄓㄠ ㄏㄜˊ","是個":"ㄕˋ ㄍㄜ˙","時刻":"ㄕˊ ㄎㄜˋ","時刻表":"ㄕˊ ㄎㄜˋ ㄅㄧㄠˇ","晃眼":"ㄏㄨㄤˋ ㄧㄢˇ","普遍":"ㄆㄨˇ ㄅㄧㄢˋ","智能不足":"ㄓˋ ㄋㄥˊ ㄅㄨˋ ㄗㄨˊ","暑假":"ㄕㄨˇ ㄐㄧㄚˋ","暴露":"ㄆㄨˋ ㄌㄨˋ","曉得":"ㄒㄧㄠˇ ㄉㄜˊ","曲子":"ㄑㄩˇ ㄗ˙","曲調":"ㄑㄩˇ ㄉㄧㄠˋ","更動":"ㄍㄥ ㄉㄨㄥˋ","更名":"ㄍㄥ ㄇㄧㄥˊ","更年期":"ㄍㄥ ㄋㄧㄢˊ ㄑㄧˊ","更換":"ㄍㄥ ㄏㄨㄢˋ","更改":"ㄍㄥ ㄍㄞˇ","更新":"ㄍㄥ ㄒㄧㄣ","更正":"ㄍㄥ ㄓㄥˋ","更為":"ㄍㄥˋ ㄨㄟˊ","更生":"ㄍㄥ ㄕㄥ","曾文":"ㄗㄥ ㄨㄣˊ","最為":"ㄗㄨㄟˋ ㄨㄟˊ","最長":"ㄗㄨㄟˋ ㄓㄤˇ","會中":"ㄏㄨㄟˋ ㄓㄨㄥˋ","會得":"ㄏㄨㄟˋ ㄉㄜˊ","會計":"ㄎㄨㄞˋ ㄐㄧˋ","會計室":"ㄎㄨㄞˋ ㄐㄧˋ ㄕˋ","會計師":"ㄎㄨㄞˋ ㄐㄧˋ ㄕ","會長":"ㄏㄨㄟˋ ㄓㄤˇ","有個":"ㄧㄡˇ ㄍㄜ˙","有得":"ㄧㄡˇ ㄉㄜˊ","有所不同":"ㄧㄡˇ ㄙㄨㄛˇ ㄅㄨˋ ㄊㄨㄥˊ","有空":"ㄧㄡˇ ㄎㄨㄥˋ","服務處":"ㄈㄨˊ ㄨˋ ㄔㄨˋ","朝向":"ㄔㄠˊ ㄒㄧㄤˋ","朝著":"ㄔㄠˊ ㄓㄜ˙","朝野":"ㄔㄠˊ ㄧㄝˇ","期數":"ㄑㄧˊ ㄕㄨˋ","未了":"ㄨㄟˋ ㄌㄧㄠˇ","本地":"ㄅㄣˇ ㄉㄧˋ","本校":"ㄅㄣˇ ㄒㄧㄠˋ","本相":"ㄅㄣˇ ㄒㄧㄤˋ","本處":"ㄅㄣˇ ㄔㄨˋ","本行":"ㄅㄣˇ ㄏㄤˊ","李子":"ㄌㄧˇ ㄗ˙","村長":"ㄘㄨㄣ ㄓㄤˇ","杯子":"ㄅㄟ ㄗ˙","東部地區":"ㄉㄨㄥ ㄅㄨˋ ㄉㄧˋ ㄑㄩ","板子":"ㄅㄢˇ ㄗ˙","林地":"ㄌㄧㄣˊ ㄉㄧˋ","林子":"ㄌㄧㄣˊ ㄗ˙","果子":"ㄍㄨㄛˇ ㄗ˙","某個":"ㄇㄡˇ ㄍㄜ˙","柔和":"ㄖㄡˊ ㄏㄜˊ","柚子":"ㄧㄡˋ ㄗ˙","柬埔寨":"ㄐㄧㄢˇ ㄆㄨˇ ㄓㄞˋ","柱子":"ㄓㄨˋ ㄗ˙","栗子":"ㄌㄧˋ ㄗ˙","校刊":"ㄒㄧㄠˋ ㄎㄢ","校務":"ㄒㄧㄠˋ ㄨˋ","校區":"ㄒㄧㄠˋ ㄑㄩ","校友":"ㄒㄧㄠˋ ㄧㄡˇ","校友會":"ㄒㄧㄠˋ ㄧㄡˇ ㄏㄨㄟˋ","校史":"ㄒㄧㄠˋ ㄕˇ","校園":"ㄒㄧㄠˋ ㄩㄢˊ","校址":"ㄒㄧㄠˋ ㄓˇ","校外":"ㄒㄧㄠˋ ㄨㄞˋ","校徽":"ㄒㄧㄠˋ ㄏㄨㄟ","校慶":"ㄒㄧㄠˋ ㄑㄧㄥˋ","校方":"ㄒㄧㄠˋ ㄈㄤ","校歌":"ㄒㄧㄠˋ ㄍㄜ","校舍":"ㄒㄧㄠˋ ㄕㄜˋ","校長":"ㄒㄧㄠˋ ㄓㄤˇ","校長室":"ㄒㄧㄠˋ ㄓㄤˇ ㄕˋ","校門":"ㄒㄧㄠˋ ㄇㄣˊ","校際":"ㄒㄧㄠˋ ㄐㄧˋ","格子":"ㄍㄜˊ ㄗ˙","格調":"ㄍㄜˊ ㄉㄧㄠˋ","栽種":"ㄗㄞ ㄓㄨㄥˋ","案子":"ㄢˋ ㄗ˙","桌子":"ㄓㄨㄛ ㄗ˙","梅子":"ㄇㄟˊ ㄗ˙","椅子":"ㄧˇ ㄗ˙","椰子":"ㄧㄝˊ ㄗ˙","極大":"ㄐㄧˊ ㄉㄞˋ","極為":"ㄐㄧˊ ㄨㄟˊ","樂器":"ㄩㄝˋ ㄑㄧˋ","樂團":"ㄩㄝˋ ㄊㄨㄢˊ","樂壇":"ㄩㄝˋ ㄊㄢˊ","樂曲":"ㄩㄝˋ ㄑㄩˇ","樂章":"ㄩㄝˋ ㄓㄤ","樂迷":"ㄩㄝˋ ㄇㄧˊ","樂隊":"ㄩㄝˋ ㄉㄨㄟˋ","標的":"ㄅㄧㄠ ㄉㄧˋ","標識":"ㄅㄧㄠ ㄓˋ","樣子":"ㄧㄤˋ ㄗ˙","橘子":"ㄐㄩˊ ㄗ˙","機車行":"ㄐㄧ ㄔㄜ ㄏㄤˊ","檜木":"ㄎㄨㄞˋ ㄇㄨˋ","次數":"ㄘˋ ㄕㄨˋ","次長":"ㄘˋ ㄓㄤˇ","歌仔戲":"ㄍㄜ ㄗㄞˇ ㄒㄧˋ","歌子":"ㄍㄜ ㄗ˙","歌曲":"ㄍㄜ ㄑㄩˇ","歐洲地區":"ㄡ ㄓㄡ ㄉㄧˋ ㄑㄩ","正和":"ㄓㄥˋ ㄏㄜˊ","此刻":"ㄘˇ ㄎㄜˋ","此地":"ㄘˇ ㄉㄧˋ","此為":"ㄘˇ ㄨㄟˊ","此處":"ㄘˇ ㄔㄨˋ","步調":"ㄅㄨˋ ㄉㄧㄠˋ","殖民地":"ㄓˊ ㄇㄧㄣˊ ㄉㄧˋ","殷切":"ㄧㄣ ㄑㄧㄝˋ","母校":"ㄇㄨˇ ㄒㄧㄠˋ","每一個":"ㄇㄟˇ ㄧ ㄍㄜ˙","每一個人":"ㄇㄟˇ ㄧ ㄍㄜ˙ ㄖㄣˊ","每個":"ㄇㄟˇ ㄍㄜ˙","每個人":"ㄇㄟˇ ㄍㄜ˙ ㄖㄣˊ","每個月":"ㄇㄟˇ ㄍㄜ˙ ㄩㄝˋ","比比":"ㄅㄧˋ ㄅㄧˋ","比鄰":"ㄅㄧˋ ㄌㄧㄣˊ","氯化":"ㄌㄩˋ ㄏㄨㄚˋ","水分":"ㄕㄨㄟˇ ㄈㄣˋ","水滸傳":"ㄕㄨㄟˇ ㄏㄨˇ ㄓㄨㄢˋ","水量":"ㄕㄨㄟˇ ㄌㄧㄤˋ","水陸":"ㄕㄨㄟˇ ㄌㄨˋ","永不":"ㄩㄥˇ ㄅㄨˋ","永和":"ㄩㄥˇ ㄏㄜˊ","永和區":"ㄩㄥˇ ㄏㄜˊ ㄑㄩ","永和市":"ㄩㄥˇ ㄏㄜˊ ㄕˋ","求得":"ㄑㄧㄡˊ ㄉㄜˊ","汗水":"ㄏㄢˋ ㄕㄨㄟˇ","決不":"ㄐㄩㄝˊ ㄅㄨˋ","沒收":"ㄇㄛˋ ㄕㄡ","沙烏地":"ㄕㄚ ㄨ ㄉㄧˋ","沮喪":"ㄐㄩˇ ㄙㄤˋ","沸騰":"ㄈㄟˋ ㄊㄥˊ","沿革":"ㄧㄢˊ ㄍㄜˊ","泌尿":"ㄇㄧˋ ㄋㄧㄠˋ","泌尿科":"ㄇㄧˋ ㄋㄧㄠˋ ㄎㄜ","法國":"ㄈㄚˋ ㄍㄨㄛˊ","法子":"ㄈㄚˊ ㄗ˙","洋行":"ㄧㄤˊ ㄏㄤˊ","洞穴":"ㄉㄨㄥˋ ㄒㄩㄝˋ","活絡":"ㄏㄨㄛˊ ㄌㄨㄛˋ","流行歌曲":"ㄌㄧㄡˊ ㄒㄧㄥˊ ㄍㄜ ㄑㄩˇ","流量":"ㄌㄧㄡˊ ㄌㄧㄤˋ","浪漫":"ㄌㄤˋ ㄇㄢˋ","海地":"ㄏㄞˇ ㄉㄧˋ","海陸":"ㄏㄞˇ ㄌㄨˋ","消長":"ㄒㄧㄠ ㄓㄤˇ","淪為":"ㄌㄨㄣˊ ㄨㄟˊ","深切":"ㄕㄣ ㄑㄧㄝˋ","深刻":"ㄕㄣ ㄎㄜˋ","深處":"ㄕㄣ ㄔㄨˋ","混凝土":"ㄏㄨㄣˋ ㄋㄧㄥˊ ㄊㄨˇ","混合":"ㄏㄨㄣˋ ㄏㄜˊ","混沌":"ㄏㄨㄣˋ ㄉㄨㄣˋ","混紡":"ㄏㄨㄣˋ ㄈㄤˇ","淹沒":"ㄧㄢ ㄇㄛˋ","清朝":"ㄑㄧㄥ ㄔㄠˊ","渡假":"ㄉㄨˋ ㄐㄧㄚˋ","港都":"ㄍㄤˇ ㄉㄨ","溫和":"ㄨㄣ ㄏㄜˊ","溼地":"ㄕ ㄉㄧˋ","漂亮":"ㄆㄧㄠˋ ㄌㄧㄤˋ","漂漂":"ㄆㄧㄠˋ ㄆㄧㄠˋ","漂白":"ㄆㄧㄠˇ ㄅㄞˊ","漫步":"ㄇㄢˋ ㄅㄨˋ","漫畫":"ㄇㄢˋ ㄏㄨㄚˋ","漫畫家":"ㄇㄢˋ ㄏㄨㄚˋ ㄐㄧㄚ","漫談":"ㄇㄢˋ ㄊㄢˊ","漫遊":"ㄇㄢˋ ㄧㄡˊ","漫長":"ㄇㄢˋ ㄔㄤˊ","漸長":"ㄐㄧㄢˋ ㄓㄤˇ","潭子":"ㄊㄢˊ ㄗ˙","潭子區":"ㄊㄢˊ ㄗ˙ ㄑㄩ","澎湖":"ㄆㄥˊ ㄏㄨˊ","澎湖縣":"ㄆㄥˊ ㄏㄨˊ ㄒㄧㄢˋ","濺到":"ㄐㄧㄢˋ ㄉㄠˋ","災難":"ㄗㄞ ㄋㄢˋ","為中":"ㄨㄟˊ ㄓㄨㄥ","為中心":"ㄨㄟˊ ㄓㄨㄥ ㄒㄧㄣ","為主":"ㄨㄟˊ ㄓㄨˇ","為人":"ㄨㄟˊ ㄖㄣˊ","為什麼":"ㄨㄟˋ ㄕㄜˊ ㄇㄛˊ","為何":"ㄨㄟˊ ㄏㄜˊ","為何不":"ㄨㄟˋ ㄏㄜˊ ㄅㄨˋ","為佳":"ㄨㄟˊ ㄐㄧㄚ","為例":"ㄨㄟˊ ㄌㄧˋ","為力":"ㄨㄟˊ ㄌㄧˋ","為啥":"ㄨㄟˊ ㄕㄚˊ","為大":"ㄨㄟˊ ㄉㄚˋ","為宜":"ㄨㄟˊ ㄧˊ","為師":"ㄨㄟˊ ㄕ","為數":"ㄨㄟˊ ㄕㄨˋ","為期":"ㄨㄟˊ ㄑㄧˊ","為本":"ㄨㄟˊ ㄅㄣˇ","為止":"ㄨㄟˊ ㄓˇ","為由":"ㄨㄟˊ ㄧㄡˊ","為要":"ㄨㄟˊ ㄧㄠˋ","為輔":"ㄨㄟˊ ㄈㄨˇ","為重":"ㄨㄟˊ ㄓㄨㄥˋ","為限":"ㄨㄟˊ ㄒㄧㄢˋ","為難":"ㄨㄟˊ ㄋㄢˊ","為非":"ㄨㄟˊ ㄈㄟ","為首":"ㄨㄟˊ ㄕㄡˇ","無不":"ㄨˊ ㄅㄨˋ","無尾熊":"ㄨˊ ㄨㄟˇ ㄒㄩㄥˊ","無數":"ㄨˊ ㄕㄨˋ","無處":"ㄨˊ ㄔㄨˋ","無量":"ㄨˊ ㄌㄧㄤˋ","煤礦":"ㄇㄟˊ ㄎㄨㄤˋ","照相":"ㄓㄠˋ ㄒㄧㄤˋ","照相機":"ㄓㄠˋ ㄒㄧㄤˋ ㄐㄧ","照相館":"ㄓㄠˋ ㄒㄧㄤˋ ㄍㄨㄢˇ","熱絡":"ㄖㄜˋ ㄌㄨㄛˋ","熱量":"ㄖㄜˋ ㄌㄧㄤˋ","營地":"ㄧㄥˊ ㄉㄧˋ","營業處":"ㄧㄥˊ ㄧㄝˋ ㄔㄨˋ","爵士樂":"ㄐㄩㄝˊ ㄕˋ ㄩㄝˋ","片刻":"ㄆㄧㄢˋ ㄎㄜˋ","片子":"ㄆㄧㄢˋ ㄗ˙","牌子":"ㄆㄞˊ ㄗ˙","牛仔褲":"ㄋㄧㄡˊ ㄗㄞˇ ㄎㄨˋ","牡丹":"ㄇㄨˇ ㄉㄢ","牡羊座":"ㄇㄨˇ ㄧㄤˊ ㄗㄨㄛˋ","物價指數":"ㄨˋ ㄐㄧㄚˋ ㄓˇ ㄕㄨˋ","特地":"ㄊㄜˋ ㄉㄧˋ","猴子":"ㄏㄡˊ ㄗ˙","獲勝":"ㄏㄨㄛˋ ㄕㄥˋ","獲得":"ㄏㄨㄛˋ ㄉㄜˊ","率先":"ㄕㄨㄞˋ ㄒㄧㄢ","率團":"ㄕㄨㄞˋ ㄊㄨㄢˊ","率領":"ㄕㄨㄞˋ ㄌㄧㄥˇ","王朝":"ㄨㄤˊ ㄔㄠˊ","珍藏":"ㄓㄣ ㄘㄤˊ","珠子":"ㄓㄨ ㄗ˙","班數":"ㄅㄢ ㄕㄨˋ","班長":"ㄅㄢ ㄓㄤˇ","理事長":"ㄌㄧˇ ㄕˋ ㄓㄤˇ","琵琶":"ㄆㄧˊ ㄆㄚˊ","琺瑯":"ㄈㄚˋ ㄌㄤˊ","瑪麗亞":"ㄇㄚˇ ㄌㄧˊ ㄧㄚˇ","瓜地馬拉":"ㄍㄨㄚ ㄉㄧˋ ㄇㄚˇ ㄌㄚ","瓦都茲":"ㄨㄚˇ ㄉㄨ ㄗ","瓶子":"ㄆㄧㄥˊ ㄗ˙","甚多":"ㄕㄣˋ ㄉㄨㄛ","甚或":"ㄕㄣˋ ㄏㄨㄛˋ","甚為":"ㄕㄣˋ ㄨㄟˊ","甚至":"ㄕㄣˋ ㄓˋ","甚至在":"ㄕㄣˋ ㄓˋ ㄗㄞˋ","甚至於":"ㄕㄣˋ ㄓˋ ㄩˊ","甚至有":"ㄕㄣˋ ㄓˋ ㄧㄡˇ","生產量":"ㄕㄥ ㄔㄢˇ ㄌㄧㄤˋ","生長":"ㄕㄥ ㄓㄤˇ","產地":"ㄔㄢˇ ㄉㄧˋ","產量":"ㄔㄢˇ ㄌㄧㄤˋ","用地":"ㄩㄥˋ ㄉㄧˋ","用水量":"ㄩㄥˋ ㄕㄨㄟˇ ㄌㄧㄤˋ","用量":"ㄩㄥˋ ㄌㄧㄤˋ","田地":"ㄊㄧㄢˊ ㄉㄧˋ","田尾":"ㄊㄧㄢˊ ㄨㄟˇ","男孩子":"ㄋㄢˊ ㄏㄞˊ ㄗ˙","留個":"ㄌㄧㄡˊ ㄍㄜ˙","畜產":"ㄔㄨˋ ㄔㄢˇ","番茄":"ㄈㄢ ㄑㄧㄝˊ","番茄汁":"ㄈㄢ ㄑㄧㄝˊ ㄓ","異數":"ㄧˋ ㄕㄨˋ","當個":"ㄉㄤ ㄍㄜ˙","當地":"ㄉㄤ ㄉㄧˋ","當舖":"ㄉㄤˋ ㄆㄨˋ","疏散":"ㄕㄨ ㄙㄢˋ","痙攣":"ㄐㄧㄥˋ ㄌㄩㄢˊ","瘋子":"ㄈㄥ ㄗ˙","癌症":"ㄧㄢˊ ㄓㄥˋ","登陸":"ㄉㄥ ㄌㄨˋ","登革熱":"ㄉㄥ ㄍㄜˊ ㄖㄜˋ","發展為":"ㄈㄚ ㄓㄢˇ ㄨㄟˊ","的確":"ㄉㄧˊ ㄑㄩㄝˋ","的確是":"ㄉㄧˊ ㄑㄩㄝˋ ㄕˋ","皆為":"ㄐㄧㄝ ㄨㄟˊ","皇冠":"ㄏㄨㄤˊ ㄍㄨㄢ","皮革":"ㄆㄧˊ ㄍㄜˊ","盆地":"ㄆㄣˊ ㄉㄧˋ","益處":"ㄧˋ ㄔㄨˋ","盛名":"ㄕㄥˋ ㄇㄧㄥˊ","盛大":"ㄕㄥˋ ㄉㄚˋ","盛會":"ㄕㄥˋ ㄏㄨㄟˋ","盛產":"ㄕㄥˋ ㄔㄢˇ","盛行":"ㄕㄥˋ ㄒㄧㄥˊ","盡量":"ㄐㄧㄣˋ ㄌㄧㄤˋ","目前為止":"ㄇㄨˋ ㄑㄧㄢˊ ㄨㄟˊ ㄓˇ","目的":"ㄇㄨˋ ㄉㄧˋ","目的地":"ㄇㄨˋ ㄉㄧˋ ㄉㄧˋ","直播":"ㄓˊ ㄅㄛ","相士":"ㄒㄧㄤˋ ㄕˋ","相應":"ㄒㄧㄤ ㄧㄥˋ","相機":"ㄒㄧㄤˋ ㄐㄧ","相片":"ㄒㄧㄤˋ ㄆㄧㄢˋ","相簿":"ㄒㄧㄤˋ ㄅㄨˋ","省思":"ㄒㄧㄥˇ ㄙ","省長":"ㄕㄥˇ ㄓㄤˇ","看一下":"ㄎㄢˋ ㄧˊ ㄒㄧㄚˋ","看一看":"ㄎㄢˋ ㄧˊ ㄎㄢˋ","看不出":"ㄎㄢˋ ㄅㄨˋ ㄔㄨ","看守所":"ㄎㄢ ㄕㄡˇ ㄙㄨㄛˇ","看板":"ㄎㄢ ㄅㄢˇ","看護":"ㄎㄢ ㄏㄨˋ","真不":"ㄓㄣ ㄅㄨˋ","真得":"ㄓㄣ ㄉㄜˊ","真相":"ㄓㄣ ㄒㄧㄤˋ","睡不著":"ㄕㄨㄟˋ ㄅㄨˋ ㄓㄠˊ","睡覺":"ㄕㄨㄟˋ ㄐㄧㄠˋ","瞭望":"ㄌㄧㄠˋ ㄨㄤˋ","知不知道":"ㄓ ㄅㄨˋ ㄓ ㄉㄠˋ","確切":"ㄑㄩㄝˋ ㄑㄧㄝˋ","礦業":"ㄎㄨㄤˋ ㄧㄝˋ","礦油":"ㄎㄨㄤˋ ㄧㄡˊ","礦泉水":"ㄎㄨㄤˋ ㄑㄩㄢˊ ㄕㄨㄟˇ","礦物":"ㄎㄨㄤˋ ㄨˋ","礦物質":"ㄎㄨㄤˋ ㄨˋ ㄓˊ","礦產":"ㄎㄨㄤˋ ㄔㄢˇ","社會經濟":"ㄕㄜˋ ㄏㄨㄟˋ ㄐㄧㄥ ㄐㄧˋ","社會處":"ㄕㄜˋ ㄏㄨㄟˋ ㄔㄨˋ","社長":"ㄕㄜˋ ㄓㄤˇ","祇是":"ㄓˇ ㄕˋ","祇有":"ㄓˇ ㄧㄡˇ","祇要":"ㄓˇ ㄧㄠˋ","祕密":"ㄇㄧˋ ㄇㄧˋ","祕書":"ㄇㄧˋ ㄕㄨ","祕書長":"ㄇㄧˋ ㄕㄨ ㄓㄤˇ","祕笈":"ㄇㄧˋ ㄐㄧˊ","祕訣":"ㄇㄧˋ ㄐㄩㄝˊ","神祕":"ㄕㄣˊ ㄇㄧˋ","祥和":"ㄒㄧㄤˊ ㄏㄜˊ","票數":"ㄆㄧㄠˋ ㄕㄨˋ","禁忌":"ㄐㄧㄣˋ ㄐㄧˋ","禁止":"ㄐㄧㄣˋ ㄓˇ","福和":"ㄈㄨˊ ㄏㄜˊ","私校":"ㄙ ㄒㄧㄠˋ","私立學校":"ㄙ ㄌㄧˋ ㄒㄩㄝˊ ㄒㄧㄠˋ","科長":"ㄎㄜ ㄓㄤˇ","秘書處":"ㄇㄧˋ ㄕㄨ ㄔㄨˋ","秘書長":"ㄇㄧˋ ㄕㄨ ㄓㄤˇ","稅捐處":"ㄕㄨㄟˋ ㄐㄩㄢ ㄔㄨˋ","種植":"ㄓㄨㄥˋ ㄓˊ","稱之為":"ㄔㄥ ㄓ ㄨㄟˊ","稱為":"ㄔㄥ ㄨㄟˊ","稱職":"ㄔㄥˋ ㄓˊ","空地":"ㄎㄨㄥˋ ㄉㄧˋ","空格":"ㄎㄨㄥˋ ㄍㄜˊ","空白":"ㄎㄨㄥˋ ㄅㄞˊ","空難":"ㄎㄨㄥ ㄋㄢˋ","穿著":"ㄔㄨㄢ ㄓㄨㄛˊ","立刻":"ㄌㄧˋ ㄎㄜˋ","站長":"ㄓㄢˋ ㄓㄤˇ","第一個":"ㄉㄧˋ ㄧ ㄍㄜ˙","第一卷":"ㄉㄧˋ ㄧ ㄐㄩㄢˋ","第三個":"ㄉㄧˋ ㄙㄢ ㄍㄜ˙","第二個":"ㄉㄧˋ ㄦˋ ㄍㄜ˙","答應":"ㄉㄚ ㄧㄥˋ","算數":"ㄙㄨㄢˋ ㄕㄨˋ","管樂":"ㄍㄨㄢˇ ㄩㄝˋ","管理處":"ㄍㄨㄢˇ ㄌㄧˇ ㄔㄨˋ","篇數":"ㄆㄧㄢ ㄕㄨˋ","籌備處":"ㄔㄡˊ ㄅㄟˋ ㄔㄨˋ","籠罩":"ㄌㄨㄥˊ ㄓㄠˋ","精華區":"ㄐㄧㄥ ㄏㄨㄚ ㄑㄩ","約為":"ㄩㄝ ㄨㄟˊ","級數":"ㄐㄧˊ ㄕㄨˋ","索菲亞":"ㄙㄨㄛˇ ㄈㄟ ㄧㄚˋ","紫微斗數":"ㄗˇ ㄨㄟˊ ㄉㄡˇ ㄕㄨˋ","累了":"ㄌㄟˊ ㄌㄜ˙","累積":"ㄌㄟˇ ㄐㄧ","累計":"ㄌㄟˇ ㄐㄧˋ","累進":"ㄌㄟˇ ㄐㄧㄣˋ","終了":"ㄓㄨㄥ ㄌㄧㄠˇ","組曲":"ㄗㄨˇ ㄑㄩˇ","組長":"ㄗㄨˇ ㄓㄤˇ","絆倒":"ㄅㄢˋ ㄉㄠˇ","結實":"ㄐㄧㄝ ㄕˊ","結尾":"ㄐㄧㄝˊ ㄨㄟˇ","結紮":"ㄐㄧㄝˊ ㄗㄚ","絕不":"ㄐㄩㄝˊ ㄅㄨˋ","絕不能":"ㄐㄩㄝˊ ㄅㄨˋ ㄋㄥˊ","絕地":"ㄐㄩㄝˊ ㄉㄧˋ","絕地武士":"ㄐㄩㄝˊ ㄉㄧˋ ㄨˇ ㄕˋ","絕大多數":"ㄐㄩㄝˊ ㄉㄚˋ ㄉㄨㄛ ㄕㄨˋ","給付":"ㄐㄧˇ ㄈㄨˋ","統統":"ㄊㄨㄥ ㄊㄨㄥ","經濟":"ㄐㄧㄥ ㄐㄧˋ","經濟危機":"ㄐㄧㄥ ㄐㄧˋ ㄨㄟˊ ㄐㄧ","經濟學":"ㄐㄧㄥ ㄐㄧˋ ㄒㄩㄝˊ","經濟建設":"ㄐㄧㄥ ㄐㄧˋ ㄐㄧㄢˋ ㄕㄜˋ","經濟日報":"ㄐㄧㄥ ㄐㄧˋ ㄖˋ ㄅㄠˋ","經濟活動":"ㄐㄧㄥ ㄐㄧˋ ㄏㄨㄛˊ ㄉㄨㄥˋ","經濟系":"ㄐㄧㄥ ㄐㄧˋ ㄒㄧˋ","經濟部":"ㄐㄧㄥ ㄐㄧˋ ㄅㄨˋ","經絡":"ㄐㄧㄥ ㄌㄨㄛˋ","綜合":"ㄗㄨㄥˋ ㄏㄜˊ","綜合性":"ㄗㄨㄥˋ ㄏㄜˊ ㄒㄧㄥˋ","綜合醫院":"ㄗㄨㄥˋ ㄏㄜˊ ㄧ ㄩㄢˋ","綜藝":"ㄗㄨㄥˋ ㄧˋ","綜覽":"ㄗㄨㄥˋ ㄌㄢˇ","綜觀":"ㄗㄨㄥˋ ㄍㄨㄢ","綠地":"ㄌㄩˋ ㄉㄧˋ","維繫":"ㄨㄟˊ ㄒㄧˋ","網絡":"ㄨㄤˇ ㄌㄨㄛˋ","線圈":"ㄒㄧㄢˋ ㄐㄩㄢ","線性代數":"ㄒㄧㄢˋ ㄒㄧㄥˋ ㄉㄞˋ ㄕㄨˋ","編著":"ㄅㄧㄢ ㄓㄨˋ","緩和":"ㄏㄨㄢˇ ㄏㄜˊ","縣長":"ㄒㄧㄢˋ ㄓㄤˇ","縱使":"ㄗㄨㄥˋ ㄕˇ","縱火":"ㄗㄨㄥˋ ㄏㄨㄛˇ","縱然":"ㄗㄨㄥˋ ㄖㄢˊ","縱谷":"ㄗㄨㄥˋ ㄍㄨˇ","總務處":"ㄗㄨㄥˇ ㄨˋ ㄔㄨˋ","總和":"ㄗㄨㄥˇ ㄏㄜˊ","總數":"ㄗㄨㄥˇ ㄕㄨˋ","總行":"ㄗㄨㄥˇ ㄏㄤˊ","總量":"ㄗㄨㄥˇ ㄌㄧㄤˋ","總長":"ㄗㄨㄥˇ ㄓㄤˇ","總體經濟":"ㄗㄨㄥˇ ㄊㄧˇ ㄐㄧㄥ ㄐㄧˋ","繩子":"ㄕㄥˊ ㄗ˙","署長":"ㄕㄨˇ ㄓㄤˇ","罹難":"ㄌㄧˊ ㄋㄢˋ","而不能":"ㄦˊ ㄅㄨˋ ㄋㄥˊ","而為":"ㄦˊ ㄨㄟˊ","耕地":"ㄍㄥ ㄉㄧˋ","耶和華":"ㄧㄝ ㄏㄜˊ ㄏㄨㄚˊ","聖地":"ㄕㄥˋ ㄉㄧˋ","聖地牙哥":"ㄕㄥˋ ㄉㄧˋ ㄧㄚˊ ㄍㄜ","聯絡":"ㄌㄧㄢˊ ㄌㄨㄛˋ","聯絡處":"ㄌㄧㄢˊ ㄌㄨㄛˋ ㄔㄨˋ","聯繫":"ㄌㄧㄢˊ ㄒㄧˋ","聲樂家":"ㄕㄥ ㄩㄝˋ ㄐㄧㄚ","職校":"ㄓˊ ㄒㄧㄠˋ","職業學校":"ㄓˊ ㄧㄝˋ ㄒㄩㄝˊ ㄒㄧㄠˋ","肚子":"ㄉㄨˋ ㄗ˙","肝癌":"ㄍㄢ ㄧㄢˊ","股市行情":"ㄍㄨˇ ㄕˋ ㄏㄤˊ ㄑㄧㄥˊ","股長":"ㄍㄨˇ ㄓㄤˇ","肥胖":"ㄈㄟˊ ㄆㄤˋ","肺癌":"ㄈㄟˋ ㄧㄢˊ","胃癌":"ㄨㄟˋ ㄧㄢˊ","背叛":"ㄅㄟˋ ㄆㄢˋ","背後":"ㄅㄟˋ ㄏㄡˋ","背心":"ㄅㄟˋ ㄒㄧㄣ","背景":"ㄅㄟˋ ㄐㄧㄥˇ","背書":"ㄅㄟˋ ㄕㄨ","背痛":"ㄅㄟˋ ㄊㄨㄥˋ","背部":"ㄅㄟˋ ㄅㄨˋ","背面":"ㄅㄟˋ ㄇㄧㄢˋ","胖胖":"ㄆㄤˋ ㄆㄤˋ","胰液":"ㄧˊ ㄧㄝˋ","能不":"ㄋㄥˊ ㄅㄨˋ","能不能":"ㄋㄥˊ ㄅㄨˋ ㄋㄥˊ","能為":"ㄋㄥˊ ㄨㄟˊ","能量":"ㄋㄥˊ ㄌㄧㄤˋ","脂肪":"ㄓ ㄈㄤˊ","脂肪酸":"ㄓ ㄈㄤˊ ㄙㄨㄢ","脈絡":"ㄇㄛˋ ㄌㄨㄛˋ","脖子":"ㄅㄛˊ ㄗ˙","膀胱":"ㄆㄤˊ ㄍㄨㄤ","自傳":"ㄗˋ ㄓㄨㄢˋ","致勝":"ㄓˋ ㄕㄥˋ","致癌":"ㄓˋ ㄧㄢˊ","與眾不同":"ㄩˇ ㄓㄨㄥˋ ㄅㄨˋ ㄊㄨㄥˊ","興趣":"ㄒㄧㄥˋ ㄑㄩˋ","舌頭":"ㄕㄜˊ ㄊㄡ˙","舞曲":"ㄨˇ ㄑㄩˇ","般若":"ㄅㄛ ㄖㄜˇ","船長":"ㄔㄨㄢˊ ㄓㄤˇ","艦長":"ㄐㄧㄢˋ ㄓㄤˇ","色調":"ㄙㄜˋ ㄉㄧㄠˋ","花旗銀行":"ㄏㄨㄚ ㄑㄧˊ ㄧㄣˊ ㄏㄤˊ","花朵":"ㄏㄨㄚ ㄉㄨㄛˇ","若為":"ㄖㄨㄛˋ ㄨㄟˊ","苦難":"ㄎㄨˇ ㄋㄢˋ","草地":"ㄘㄠˇ ㄉㄧˋ","莫不":"ㄇㄛˋ ㄅㄨˋ","華南銀行":"ㄏㄨㄚˊ ㄋㄢˊ ㄧㄣˊ ㄏㄤˋ","華爾街":"ㄏㄨㄚ ㄦˇ ㄐㄧㄝ","華盛頓":"ㄏㄨㄚˊ ㄕㄥˋ ㄉㄨㄣˋ","萬個":"ㄨㄢˋ ㄍㄜ˙","落地":"ㄌㄨㄛˋ ㄉㄧˋ","葉子":"ㄧㄝˋ ㄗ˙","著作":"ㄓㄨˋ ㄗㄨㄛˋ","著作人":"ㄓㄨˋ ㄗㄨㄛˋ ㄖㄣˊ","著作權":"ㄓㄨˋ ㄗㄨㄛˋ ㄑㄩㄢˊ","著名":"ㄓㄨˋ ㄇㄧㄥˊ","著實":"ㄓㄠˊ ㄕˊ","著手":"ㄓㄨㄛˊ ㄕㄡˇ","著眼":"ㄓㄠˊ ㄧㄢˇ","著者":"ㄓㄨˋ ㄓㄜˇ","著色":"ㄓㄨㄛˊ ㄙㄜˋ","著述":"ㄓㄨˋ ㄕㄨˋ","著重":"ㄓㄨㄛˊ ㄓㄨㄥˋ","著重於":"ㄓㄨㄛˊ ㄓㄨㄥˋ ㄩˊ","董事長":"ㄉㄨㄥˇ ㄕˋ ㄓㄤˇ","蒙羅維亞":"ㄇㄥˊ ㄌㄨㄛˊ ㄨㄟˊ ㄧㄚˋ","蕃茄":"ㄈㄢ ㄑㄧㄝˊ","蕃茄汁":"ㄈㄢ ㄑㄧㄝˊ ㄓ","薄弱":"ㄅㄛˊ ㄖㄨㄛˋ","薄膜":"ㄅㄛˊ ㄇㄛˊ","薄薄":"ㄅㄛˊ ㄅㄛˊ","薄識":"ㄅㄛˊ ㄕˋ","薔薇":"ㄑㄧㄤˊ ㄨㄟ","藏書":"ㄘㄤˊ ㄕㄨ","藏經":"ㄘㄤˊ ㄐㄧㄥ","蘊藏":"ㄩㄣˋ ㄘㄤˊ","蘋果":"ㄆㄧㄥˊ ㄍㄨㄛˇ","虎尾":"ㄏㄨˇ ㄨㄟˇ","虎穴":"ㄏㄨˇ ㄒㄩㄝˋ","處分":"ㄔㄨˇ ㄈㄣˋ","處所":"ㄔㄨˋ ㄙㄨㄛˇ","處處":"ㄔㄨˋ ㄔㄨˋ","處長":"ㄔㄨˋ ㄓㄤˇ","號召":"ㄏㄠˋ ㄓㄠˋ","號子":"ㄏㄠˋ ㄗ˙","蚊子":"ㄨㄣˊ ㄗ˙","螞蟻":"ㄇㄚˇ ㄧˇ","螞蟻上樹":"ㄇㄚˇ ㄧˇ ㄕㄤˋ ㄕㄨˋ","血液":"ㄒㄧㄝˇ ㄧㄝˋ","行列":"ㄏㄤˊ ㄌㄧㄝˋ","行家":"ㄏㄤˊ ㄐㄧㄚ","行庫":"ㄏㄤˊ ㄎㄨˋ","行情":"ㄏㄤˊ ㄑㄧㄥˊ","行情表":"ㄏㄤˊ ㄑㄧㄥˊ ㄅㄧㄠˇ","行政院長":"ㄒㄧㄥˊ ㄓㄥˋ ㄩㄢˋ ㄓㄤˇ","行業":"ㄏㄤˊ ㄧㄝˋ","行為":"ㄒㄧㄥˊ ㄨㄟˊ","行號":"ㄏㄤˊ ㄏㄠˋ","衛生處":"ㄨㄟˋ ㄕㄥ ㄔㄨˋ","衣著":"ㄧ ㄓㄨㄛˊ","袋子":"ㄉㄞˋ ㄗ˙","裂縫":"ㄌㄧㄝˋ ㄈㄥˋ","補校":"ㄅㄨˇ ㄒㄧㄠˋ","補給":"ㄅㄨˇ ㄐㄧˇ","補給站":"ㄅㄨˇ ㄐㄧˇ ㄓㄢˋ","補習學校":"ㄅㄨˇ ㄒㄧˊ ㄒㄩㄝˊ ㄒㄧㄠˋ","褲子":"ㄎㄨˋ ㄗ˙","襪子":"ㄨㄚˋ ㄗ˙","要不":"ㄧㄠˋ ㄅㄨˋ","要不然":"ㄧㄠˋ ㄅㄨˋ ㄖㄢˊ","要和":"ㄧㄠˋ ㄏㄜˊ","要求":"ㄧㄠ ㄑㄧㄡˊ","見得":"ㄐㄧㄢˋ ㄉㄜˊ","視為":"ㄕˋ ㄨㄟˊ","視網膜":"ㄕˋ ㄨㄤˇ ㄇㄛˋ","親切":"ㄑㄧㄣ ㄑㄧㄝˋ","覺得":"ㄐㄩㄝˊ ㄉㄜˊ","解剖":"ㄐㄧㄝˇ ㄆㄡˇ","解剖學":"ㄐㄧㄝˇ ㄆㄡˇ ㄒㄩㄝˊ","解散":"ㄐㄧㄝˇ ㄙㄢˋ","計數":"ㄐㄧˋ ㄕㄨˋ","計數器":"ㄐㄧˋ ㄕㄨˋ ㄑㄧˋ","計量":"ㄐㄧˋ ㄌㄧㄤˋ","計量地理":"ㄐㄧˋ ㄌㄧㄤˋ ㄉㄧˋ ㄌㄧˇ","訓導處":"ㄒㄩㄣˋ ㄉㄠˇ ㄔㄨˋ","記得":"ㄐㄧˋ ㄉㄜˊ","記數":"ㄐㄧˋ ㄕㄨˋ","試卷":"ㄕˋ ㄐㄩㄢˋ","話匣子":"ㄏㄨㄚˋ ㄒㄧㄚˊ ㄗ˙","該地":"ㄍㄞ ㄉㄧˋ","該校":"ㄍㄞ ㄒㄧㄠˋ","該處":"ㄍㄞ ㄔㄨˋ","認得":"ㄖㄣˋ ㄉㄜˊ","認為":"ㄖㄣˋ ㄨㄟˊ","認為是":"ㄖㄣˋ ㄨㄟˊ ㄕˋ","誤以為":"ㄨˋ ㄧˇ ㄨㄟˊ","說不出":"ㄕㄨㄛ ㄅㄨˋ ㄔㄨ","說服":"ㄕㄨㄟˋ ㄈㄨˊ","課長":"ㄎㄜˋ ㄓㄤˇ","調動":"ㄉㄧㄠˋ ㄉㄨㄥˋ","調和":"ㄊㄧㄠˊ ㄏㄜˊ","調度":"ㄉㄧㄠˋ ㄉㄨˋ","調查":"ㄉㄧㄠˋ ㄔㄚˊ","調查局":"ㄉㄧㄠˋ ㄔㄚˊ ㄐㄩˊ","調查研究":"ㄉㄧㄠˋ ㄔㄚˊ ㄧㄢˊ ㄐㄧㄡˋ","調查表":"ㄉㄧㄠˋ ㄔㄚˊ ㄅㄧㄠˇ","調閱":"ㄉㄧㄠˋ ㄩㄝˋ","談天說地":"ㄊㄢˊ ㄊㄧㄢ ㄕㄨㄛ ㄉㄧˋ","請假":"ㄑㄧㄥˇ ㄐㄧㄚˋ","請和":"ㄑㄧㄥˇ ㄏㄜˊ","論著":"ㄌㄨㄣˋ ㄓㄨˋ","論語":"ㄌㄨㄣˊ ㄩˇ","諸宮調":"ㄓㄨ ㄍㄨㄥ ㄉㄧㄠˋ","議長":"ㄧˋ ㄓㄤˇ","譽為":"ㄩˋ ㄨㄟˊ","變數":"ㄅㄧㄢˋ ㄕㄨˋ","變更":"ㄅㄧㄢˋ ㄍㄥ","變更為":"ㄅㄧㄢˋ ㄍㄥ ㄨㄟˊ","變為":"ㄅㄧㄢˋ ㄨㄟˊ","變革":"ㄅㄧㄢˋ ㄍㄜˊ","豆子":"ㄉㄡˋ ㄗ˙","豈不":"ㄑㄧˇ ㄅㄨˋ","豈不是":"ㄑㄧˇ ㄅㄨˊ ㄕˋ","豈是":"ㄑㄧˇ ㄕˋ","豐盛":"ㄈㄥ ㄕㄥˋ","負荷":"ㄈㄨˋ ㄏㄜˋ","財政部長":"ㄘㄞˊ ㄓㄥˋ ㄅㄨˋ ㄓㄤˇ","貴校":"ㄍㄨㄟˋ ㄒㄧㄠˋ","賄選":"ㄏㄨㄟˋ ㄒㄩㄢˇ","賣相":"ㄇㄞˋ ㄒㄧㄤˋ","質地":"ㄓˊ ㄉㄧˋ","質量":"ㄓˊ ㄌㄧㄤˋ","購得":"ㄍㄡˋ ㄉㄜˊ","贏得":"ㄧㄥˊ ㄉㄜˊ","跌倒":"ㄉㄧㄝˊ ㄉㄠˇ","身分":"ㄕㄣ ㄈㄣˋ","身分證":"ㄕㄣ ㄈㄣˋ ㄓㄥˋ","身子":"ㄕㄣ ㄗ˙","身為":"ㄕㄣ ㄨㄟˊ","車子":"ㄔㄜ ㄗ˙","車行":"ㄔㄜ ㄏㄤˊ","車長":"ㄔㄜ ㄓㄤˇ","較低":"ㄐㄧㄠˇ ㄉㄧ","較佳":"ㄐㄧㄠˇ ㄐㄧㄚ","較快":"ㄐㄧㄠˇ ㄎㄨㄞˋ","較早":"ㄐㄧㄠˇ ㄗㄠˇ","較高":"ㄐㄧㄠˇ ㄍㄠ","輔導處":"ㄈㄨˇ ㄉㄠˇ ㄔㄨˋ","輕薄":"ㄑㄧㄥ ㄅㄛˊ","輩分":"ㄅㄟˋ ㄈㄣˋ","輩子":"ㄅㄟˋ ㄗ˙","轉為":"ㄓㄨㄢˇ ㄨㄟˊ","轉變為":"ㄓㄨㄢˇ ㄅㄧㄢˋ ㄨㄟˊ","辦事處":"ㄅㄢˋ ㄕˋ ㄔㄨˋ","農地":"ㄋㄨㄥˊ ㄉㄧˋ","迫切":"ㄆㄛˋ ㄑㄧㄝˋ","這一個":"ㄓㄜˋ ㄧˊ ㄍㄜ˙","這一生":"ㄓㄜˋ ㄧˋ ㄕㄥ","這一點":"ㄓㄜˋ ㄧˋ ㄉㄧㄢˇ","這個":"ㄓㄜˋ ㄍㄜ˙","這個人":"ㄓㄜˋ ㄍㄜ˙ ㄖㄣˊ","這個字":"ㄓㄜˋ ㄍㄜ˙ ㄗˋ","這個月":"ㄓㄜˋ ㄍㄜ˙ ㄩㄝˋ","這個詞":"ㄓㄜˋ ㄍㄜ˙ ㄘˊ","這兒":"ㄓㄜˋ ㄦ","這幾個":"ㄓㄜˋ ㄐㄧˇ ㄍㄜ˙","這會":"ㄓㄜˋ ㄏㄨㄟˇ","這樣一來":"ㄓㄜˋ ㄧㄤˋ ㄧˋ ㄌㄞˊ","這樣子":"ㄓㄜˋ ㄧㄤˋ ㄗ˙","這麼":"ㄓㄜˋ ㄇㄜ˙","通訊處":"ㄊㄨㄥ ㄒㄩㄣˋ ㄔㄨˋ","連假":"ㄌㄧㄢˊ ㄐㄧㄚˋ","連絡":"ㄌㄧㄢˊ ㄌㄨㄛˋ","連繫":"ㄌㄧㄢˊ ㄒㄧˋ","連載":"ㄌㄧㄢˊ ㄗㄞˇ","進一步":"ㄐㄧㄣˋ ㄧˊ ㄅㄨˋ","進行曲":"ㄐㄧㄣˋ ㄒㄧㄥˊ ㄑㄩˇ","遊說":"ㄧㄡˊ ㄕㄨㄟˋ","遍及":"ㄅㄧㄢˋ ㄐㄧˊ","過分":"ㄍㄨㄛˋ ㄈㄣˋ","過半數":"ㄍㄨㄛˋ ㄅㄢˋ ㄕㄨˋ","過量":"ㄍㄨㄛˋ ㄌㄧㄤˋ","道地":"ㄉㄠˋ ㄉㄧˋ","達賴喇嘛":"ㄉㄚˊ ㄌㄞˋ ㄌㄚˇ ㄇㄚ˙","違背":"ㄨㄟˊ ㄅㄟˋ","遠處":"ㄩㄢˇ ㄔㄨˋ","適切":"ㄕˋ ㄑㄧㄝˋ","適應":"ㄕˋ ㄧㄥˋ","適當":"ㄕˋ ㄉㄤˋ","適量":"ㄕˋ ㄌㄧㄤˋ","避難":"ㄅㄧˋ ㄋㄢˋ","還不":"ㄏㄞˊ ㄅㄨˋ","還不如":"ㄏㄞˊ ㄅㄨˋ ㄖㄨˊ","還不是":"ㄏㄞˊ ㄅㄨˊ ㄕˋ","還不能":"ㄏㄞˊ ㄅㄨˋ ㄋㄥˊ","還可":"ㄏㄞˊ ㄎㄜˇ","還可以":"ㄏㄞˊ ㄎㄜˇ ㄧˇ","還在":"ㄏㄞˊ ㄗㄞˋ","還好":"ㄏㄞˊ ㄏㄠˇ","還將":"ㄏㄞˊ ㄐㄧㄤ","還很":"ㄏㄞˊ ㄏㄣˇ","還想":"ㄏㄞˊ ㄒㄧㄤˇ","還是":"ㄏㄞˊ ㄕˋ","還是在":"ㄏㄞˊ ㄕˋ ㄗㄞˋ","還是會":"ㄏㄞˊ ㄕˋ ㄏㄨㄟˋ","還是要":"ㄏㄞˊ ㄕˋ ㄧㄠˋ","還會":"ㄏㄞˊ ㄏㄨㄟˋ","還有":"ㄏㄞˊ ㄧㄡˇ","還未":"ㄏㄞˊ ㄨㄟˋ","還沒":"ㄏㄞˊ ㄇㄟˊ","還沒有":"ㄏㄞˊ ㄇㄟˊ ㄧㄡˇ","還真":"ㄏㄞˊ ㄓㄣ","還算":"ㄏㄞˊ ㄙㄨㄢˋ","還能":"ㄏㄞˊ ㄋㄥˊ","還要":"ㄏㄞˊ ㄧㄠˋ","還說":"ㄏㄞˊ ㄕㄨㄛ","那一":"ㄋㄚˇ ㄧ","那個":"ㄋㄚˋ ㄍㄜ˙","那個人":"ㄋㄚˋ ㄍㄜ˙ ㄖㄣˊ","那兒":"ㄋㄚˋ ㄦ","那麼":"ㄋㄚˋ ㄇㄜ˙","郝柏村":"ㄏㄠˇ ㄅㄛˊ ㄘㄨㄣ","部分":"ㄅㄨˋ ㄈㄣˋ","部將":"ㄅㄨˋ ㄐㄧㄤˋ","部署":"ㄅㄨˋ ㄕㄨˋ","部長":"ㄅㄨˋ ㄓㄤˇ","郵差":"ㄧㄡˊ ㄔㄞ","郵戳為憑":"ㄧㄡˊ ㄔㄨㄛ ㄨㄟˊ ㄆㄧㄥˊ","郵政儲金":"ㄧㄡˊ ㄓㄥˋ ㄔㄨˊ ㄐㄧㄣ","都不":"ㄉㄡ ㄅㄨˋ","都不能":"ㄉㄡ ㄅㄨˋ ㄋㄥˊ","都市":"ㄉㄨ ㄕˋ","都市計劃":"ㄉㄨ ㄕˋ ㄐㄧˋ ㄏㄨㄚˋ","都市計畫":"ㄉㄨ ㄕˋ ㄐㄧˋ ㄏㄨㄚˋ","都會":"ㄉㄨ ㄏㄨㄟˋ","都會區":"ㄉㄨ ㄏㄨㄟˋ ㄑㄩ","都還":"ㄉㄡ ㄏㄞˊ","鄉長":"ㄒㄧㄤ ㄓㄤˇ","酋長":"ㄑㄧㄡˊ ㄓㄤˇ","配樂":"ㄆㄟˋ ㄩㄝˋ","酒吧":"ㄐㄧㄡˇ ㄅㄚ","里長":"ㄌㄧˇ ㄓㄤˇ","重修":"ㄔㄨㄥˊ ㄒㄧㄡ","重劃":"ㄔㄨㄥˊ ㄏㄨㄚˋ","重回":"ㄔㄨㄥˊ ㄏㄨㄟˊ","重地":"ㄓㄨㄥˋ ㄉㄧˋ","重建":"ㄔㄨㄥˊ ㄐㄧㄢˋ","重慶":"ㄔㄨㄥˊ ㄑㄧㄥˋ","重播":"ㄔㄨㄥˊ ㄅㄛ","重整":"ㄔㄨㄥˊ ㄓㄥˇ","重新":"ㄔㄨㄥˊ ㄒㄧㄣ","重新路":"ㄔㄨㄥˊ ㄒㄧㄣ ㄌㄨˋ","重演":"ㄔㄨㄥˊ ㄧㄢˇ","重現":"ㄔㄨㄥˊ ㄒㄧㄢˋ","重生":"ㄔㄨㄥˊ ㄕㄥ","重申":"ㄔㄨㄥˊ ㄕㄣ","重疊":"ㄔㄨㄥˊ ㄉㄧㄝˊ","重組":"ㄔㄨㄥˊ ㄗㄨˇ","重置":"ㄔㄨㄥˊ ㄓˋ","重考":"ㄔㄨㄥˊ ㄎㄠˇ","重製":"ㄔㄨㄥˊ ㄓˋ","重複":"ㄔㄨㄥˊ ㄈㄨˋ","重複使用":"ㄔㄨㄥˊ ㄈㄨˋ ㄕˇ ㄩㄥˋ","重返":"ㄔㄨㄥˊ ㄈㄢˇ","重重":"ㄔㄨㄥˊ ㄔㄨㄥˊ","重量":"ㄓㄨㄥˋ ㄌㄧㄤˋ","重量級":"ㄓㄨㄥˋ ㄌㄧㄤˋ ㄐㄧˊ","重陽":"ㄔㄨㄥˊ ㄧㄤˊ","量化":"ㄌㄧㄤˋ ㄏㄨㄚˋ","量子":"ㄌㄧㄤˋ ㄗˇ","量產":"ㄌㄧㄤˋ ㄔㄢˇ","針灸":"ㄓㄣ ㄐㄧㄡ","銀子":"ㄧㄣˊ ㄗ˙","銀行":"ㄧㄣˊ ㄏㄤˊ","銀行團":"ㄧㄣˊ ㄏㄤˊ ㄊㄨㄢˊ","銀行業":"ㄧㄣˊ ㄏㄤˊ ㄧㄝˋ","銷售量":"ㄒㄧㄠ ㄕㄡˋ ㄌㄧㄤˋ","鎮長":"ㄓㄣˋ ㄓㄤˇ","鏡子":"ㄐㄧㄥˋ ㄗ˙","鑰匙":"ㄧㄠˋ ㄕ˙","鑰匙圈":"ㄧㄠˋ ㄕ˙ ㄑㄩㄢ","鑽石":"ㄗㄨㄢˋ ㄕˊ","長了":"ㄓㄤˇ ㄌㄜ˙","長出":"ㄓㄤˇ ㄔㄨ","長在":"ㄓㄤˇ ㄗㄞˋ","長大":"ㄓㄤˇ ㄉㄚˋ","長官":"ㄓㄤˇ ㄍㄨㄢ","長相":"ㄓㄤˇ ㄒㄧㄤˋ","長老":"ㄓㄤˇ ㄌㄠˇ","長老教會":"ㄓㄤˇ ㄌㄠˇ ㄐㄧㄠˋ ㄏㄨㄟˋ","長者":"ㄓㄤˇ ㄓㄜˇ","長輩":"ㄓㄤˇ ㄅㄟˋ","門禁":"ㄇㄣˊ ㄐㄧㄣˋ","開一":"ㄎㄞ ㄧˋ","開播":"ㄎㄞ ㄅㄛ","閒閒":"ㄐㄧㄢ ㄐㄧㄢ","間或":"ㄐㄧㄢˋ ㄏㄨㄛˋ","間接":"ㄐㄧㄢˋ ㄐㄧㄝ","間諜":"ㄐㄧㄢˋ ㄉㄧㄝˊ","關切":"ㄍㄨㄢ ㄑㄧㄝˋ","阻塞":"ㄗㄨˇ ㄙㄜˋ","阿克拉":"ㄚ˙ ㄎㄜˋ ㄌㄚ","阿布達比":"ㄚ˙ ㄅㄨˋ ㄉㄚˊ ㄅㄧˇ","阿庇亞":"ㄚ ㄅㄧˋ ㄧㄚˋ","阿彌陀佛":"ㄜ ㄇㄧˊ ㄊㄨㄛˊ ㄈㄛˊ","阿斯塔納":"ㄚ˙ ㄙ ㄊㄚˇ ㄋㄚˋ","附和":"ㄈㄨˋ ㄏㄜˋ","附著":"ㄈㄨˋ ㄓㄨㄛˊ","降為":"ㄐㄧㄤˋ ㄨㄟˊ","限量":"ㄒㄧㄢˋ ㄌㄧㄤˋ","院校":"ㄩㄢˋ ㄒㄧㄠˋ","院長":"ㄩㄢˋ ㄓㄤˇ","陣子":"ㄓㄣˋ ㄗ˙","陸上":"ㄌㄨˋ ㄕㄤˋ","陸地":"ㄌㄨˋ ㄉㄧˋ","陸續":"ㄌㄨˋ ㄒㄩˋ","陸軍":"ㄌㄨˋ ㄐㄩㄣ","隆盛":"ㄌㄨㄥˊ ㄕㄥˋ","隊長":"ㄉㄨㄟˋ ㄓㄤˇ","隨時隨地":"ㄙㄨㄟˊ ㄕˊ ㄙㄨㄟˊ ㄉㄧˋ","隱藏":"ㄧㄣˇ ㄘㄤˊ","雙重":"ㄕㄨㄤ ㄔㄨㄥˊ","雞尾酒":"ㄐㄧ ㄨㄟˇ ㄐㄧㄡˇ","離校":"ㄌㄧˊ ㄒㄧㄠˋ","難倒":"ㄋㄢˊ ㄉㄠˇ","難得":"ㄋㄢˊ ㄉㄜˊ","難民":"ㄋㄢˋ ㄇㄧㄣˊ","雨量":"ㄩˇ ㄌㄧㄤˋ","電器行":"ㄉㄧㄢˋ ㄑㄧˋ ㄏㄤˊ","電量":"ㄉㄧㄢˋ ㄌㄧㄤˋ","需求量":"ㄒㄩ ㄑㄧㄡˊ ㄌㄧㄤˋ","露出":"ㄌㄡˋ ㄔㄨ","露骨":"ㄌㄡˋ ㄍㄨˇ","青少年":"ㄑㄧㄥ ㄕㄠˋ ㄋㄧㄢˊ","非得":"ㄈㄟ ㄉㄟˇ","靠行":"ㄎㄠˋ ㄏㄤˊ","面子":"ㄇㄧㄢˋ ㄗ˙","面相":"ㄇㄧㄢˋ ㄒㄧㄤˋ","革命":"ㄍㄜˊ ㄇㄧㄥˋ","革命性":"ㄍㄜˊ ㄇㄧㄥˋ ㄒㄧㄥˋ","革新":"ㄍㄜˊ ㄒㄧㄣ","鞋子":"ㄒㄧㄝˊ ㄗ˙","音樂":"ㄧㄣ ㄩㄝˋ","音樂劇":"ㄧㄣ ㄩㄝˋ ㄐㄩˋ","音樂家":"ㄧㄣ ㄩㄝˋ ㄐㄧㄚ","音樂廳":"ㄧㄣ ㄩㄝˋ ㄊㄧㄥ","音樂會":"ㄧㄣ ㄩㄝˋ ㄏㄨㄟˋ","音樂系":"ㄧㄣ ㄩㄝˋ ㄒㄧˋ","音量":"ㄧㄣ ㄌㄧㄤˋ","響應":"ㄒㄧㄤˇ ㄧㄥˋ","頁數":"ㄧㄝˋ ㄕㄨˋ","順應":"ㄕㄨㄣˋ ㄧㄥˋ","頗為":"ㄆㄛˇ ㄨㄟˊ","頭尾":"ㄊㄡˊ ㄨㄟˇ","額頭":"ㄜˊ ㄊㄡ˙","顯著":"ㄒㄧㄢˇ ㄓㄨˋ","風扇":"ㄈㄥ ㄕㄢˋ","食物中毒":"ㄕˊ ㄨˋ ㄓㄨㄥˋ ㄉㄨˊ","飽和":"ㄅㄠˇ ㄏㄜˊ","館藏":"ㄍㄨㄢˇ ㄘㄤˊ","館長":"ㄍㄨㄢˇ ㄓㄤˇ","饅頭":"ㄇㄢˊ ㄊㄡ˙","首相":"ㄕㄡˇ ㄒㄧㄤˋ","首都":"ㄕㄡˇ ㄉㄨ","首長":"ㄕㄡˇ ㄓㄤˇ","騎兵":"ㄐㄧˋ ㄅㄧㄥ","騎士":"ㄐㄧˋ ㄕˋ","體會到":"ㄊㄧˇ ㄎㄨㄞˋ ㄉㄠˋ","高校":"ㄍㄠ ㄒㄧㄠˋ","高興":"ㄍㄠ ㄒㄧㄥˋ","魚兒":"ㄩˊ ㄦ","鴨子":"ㄧㄚ ㄗ˙","鴿子":"ㄍㄜ ㄗ˙","麻將":"ㄇㄚˊ ㄐㄧㄤˋ","點子":"ㄉㄧㄢˇ ㄗ˙","點將":"ㄉㄧㄢˇ ㄐㄧㄤˋ","點播":"ㄉㄧㄢˇ ㄅㄛ","鼎盛":"ㄉㄧㄥˇ ㄕㄥˋ","鼻咽癌":"ㄅㄧˊ ㄧㄢ ㄧㄢˊ","鼻子":"ㄅㄧˊ ㄗ˙","鼻頭":"ㄅㄧˊ ㄊㄡ˙"};


// === 臺灣注音排版與查詢模組 ===
/**
 * 臺灣注音 (ㄅㄆㄇㄈ) 查詢、解析與直式排版渲染模組
 * 支援：詞語多音字判斷、輕聲置頂、二三四聲標側邊、自訂注音覆寫語法 例：銀行(ㄧㄣˊ ㄏㄤˊ)
 */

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

const zhuyinHelper = new ZhuyinHelper();


// === 主控制器 ===
/**
 * 國語生字聽寫測驗 App (Exam Mode) 主應用控制器
 * 支援：全卷作答、交卷總覽、個別修改、逐題批改、錯題純文字記錄與錯題本
 */

const STORAGE_KEY_SETTINGS = 'gifted_s_zhuyin_exam_settings';

class ExamAppController {
  constructor() {
    this.settings = {
      countdownSeconds: 30,
      gridType: 'tian',        // 'tian' 或 'mi'
      gridSize: 'comfortable', // 'compact' (80px), 'comfortable' (150px), 'large' (200px)
      speechRate: 0.75,
      speechVolume: 1.0,
      repeatTwice: false,
      voiceURI: '',
      penOnly: false,
      soundEffects: true,
      defaultQuestionCount: 20,
      randomOrder: true,
      timerMode: 'none',       // 'none', 'total', 'per_question'
      totalMinutes: 10,
      zhuyinPromptMode: 'hide' // 'hide' (純聽寫，隱藏注音) | 'show' (看注音寫國字)
    };

    // 測驗即時狀態
    this.activeExam = {
      bankName: '',
      questions: [],           // [{ index, word, chars, strokes, hasWritten, snapshot, isCorrect }]
      currentIndex: 0,
      isEditingFromReview: false,
      startTime: 0,
      totalTimeSec: 0
    };

    this.currentCanvases = [];
    this.timer = new QuizTimer();

    // 考前翻牌複習狀態
    this.flashcardState = {
      bankName: '',
      allWords: [],
      cards: [],
      currentIndex: 0,
      isFlipped: false,
      showFrontZhuyin: false,
      unfamiliarSet: new Set(),
      reviewedSet: new Set(),
      isCompleted: false
    };

    this.initDOM();
    this.loadSettings();
    this.initTimerCallbacks();
    this.bindEvents();

    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = () => {
        this.populateVoiceList();
      };
    }

    // 初始進入測驗設定主頁
    this.showStartScreen();
  }

  initDOM() {
    // 頂欄導覽
    this.navBtns = document.querySelectorAll('.nav-btn');
    this.views = {
      start: document.getElementById('view-start'),
      flashcard: document.getElementById('view-flashcard'),
      quiz: document.getElementById('view-quiz'),
      review: document.getElementById('view-review'),
      grading: document.getElementById('view-grading'),
      result: document.getElementById('view-result'),
      records: document.getElementById('view-records'),
      banks: document.getElementById('view-banks'),
      settings: document.getElementById('view-settings')
    };

    // 測驗設定頁 (Start)
    this.selectStartBank = document.getElementById('start-bank-select');
    this.selectStartCount = document.getElementById('start-count-select');
    this.selectStartOrder = document.getElementById('start-order-select');
    this.selectStartTimer = document.getElementById('start-timer-select');
    this.selectStartZhuyinHint = document.getElementById('start-zhuyin-hint-select');
    this.btnStartExam = document.getElementById('btn-start-exam');
    this.btnStartFlashcard = document.getElementById('btn-start-flashcard');
    this.btnViewRecordsDirect = document.getElementById('btn-view-records-direct');

    // 考前翻牌複習區 (Flashcard)
    this.elFcProgress = document.getElementById('fc-progress-text');
    this.elFcBankBadge = document.getElementById('fc-bank-badge');
    this.elFcUnfamiliarBadge = document.getElementById('fc-unfamiliar-badge');
    this.btnFcShuffle = document.getElementById('btn-fc-shuffle');
    this.btnFcBackStart = document.getElementById('btn-fc-back-start');
    this.elFcCard = document.getElementById('fc-card');
    this.elFcFrontIndex = document.getElementById('fc-front-index');
    this.elFcFrontCharCount = document.getElementById('fc-front-char-count');
    this.elFcFrontZhuyinHint = document.getElementById('fc-front-zhuyin-hint');
    this.btnFcPlayFront = document.getElementById('btn-fc-play-front');
    this.btnFcHintZhuyin = document.getElementById('btn-fc-hint-zhuyin');
    this.elFcWordDisplay = document.getElementById('fc-word-display');
    this.btnFcPlayBack = document.getElementById('btn-fc-play-back');
    this.elQuizZhuyinPrompt = document.getElementById('quiz-zhuyin-prompt');
    this.btnFcMarkUnfamiliar = document.getElementById('btn-fc-mark-unfamiliar');
    this.btnFcMarkKnown = document.getElementById('btn-fc-mark-known');
    this.btnFcPrev = document.getElementById('btn-fc-prev');
    this.btnFcFlip = document.getElementById('btn-fc-flip');
    this.btnFcNext = document.getElementById('btn-fc-next');
    this.elFcCompleteBanner = document.getElementById('fc-complete-banner');
    this.elFcCompleteSummary = document.getElementById('fc-complete-summary');
    this.btnFcReviewUnfamiliar = document.getElementById('btn-fc-review-unfamiliar');
    this.btnFcRestartShuffle = document.getElementById('btn-fc-restart-shuffle');
    this.btnFcGoExam = document.getElementById('btn-fc-go-exam');

    // 聽寫作答區 (Quiz)
    this.elQuizProgress = document.getElementById('quiz-progress-text');
    this.elQuizBankBadge = document.getElementById('quiz-bank-badge');
    this.elTimerPill = document.getElementById('timer-pill');
    this.elTimerText = document.getElementById('timer-text');
    this.elPillStrip = document.getElementById('exam-pill-strip');
    this.elEditingBanner = document.getElementById('editing-banner');
    this.elEditingQNum = document.getElementById('editing-q-num');
    this.btnFinishEdit = document.getElementById('btn-finish-edit');
    this.elGridContainer = document.getElementById('tian-grid-container');
    this.btnClearCanvas = document.getElementById('btn-clear-canvas');
    this.btnUndoStroke = document.getElementById('btn-undo-stroke');
    this.btnPlayVoice = document.getElementById('btn-play-voice');
    this.btnQuizPrev = document.getElementById('btn-quiz-prev');
    this.btnQuizNext = document.getElementById('btn-quiz-next');
    this.btnQuizSubmitHead = document.getElementById('btn-quiz-submit-head');

    // 交卷總覽 (Review)
    this.elReviewStatBadge = document.getElementById('review-stat-badge');
    this.elReviewGrid = document.getElementById('review-grid');
    this.btnReviewBack = document.getElementById('btn-review-back');
    this.btnConfirmSubmit = document.getElementById('btn-confirm-submit');

    // 逐題批改 (Grading)
    this.elGradingLiveScore = document.getElementById('grading-live-score');
    this.elGradeCorrectCount = document.getElementById('grade-correct-count');
    this.elGradeWrongCount = document.getElementById('grade-wrong-count');
    this.elGradingList = document.getElementById('grading-list');
    this.btnFinishGrading = document.getElementById('btn-finish-grading');

    // 結算與錯題展示 (Result)
    this.elResultScoreNum = document.getElementById('result-score-num');
    this.elResultScorePraise = document.getElementById('result-score-praise');
    this.elResultTotalCount = document.getElementById('result-total-count');
    this.elResultCorrectCount = document.getElementById('result-correct-count');
    this.elResultWrongCount = document.getElementById('result-wrong-count');
    this.elResultTimeSpent = document.getElementById('result-time-spent');
    this.elWrongWordsContainer = document.getElementById('wrong-words-container');
    this.btnRetestWrongWords = document.getElementById('btn-retest-wrong-words');
    this.btnRetestAll = document.getElementById('btn-retest-all');
    this.btnViewRecordsFromResult = document.getElementById('btn-view-records-from-result');

    // 歷次紀錄 (Records)
    this.elStatTotalTests = document.getElementById('stat-total-tests');
    this.elStatAvgScore = document.getElementById('stat-avg-score');
    this.elStatTotalWrong = document.getElementById('stat-total-wrong');
    this.elRankingWrap = document.getElementById('ranking-pills-wrap');
    this.elHistoryList = document.getElementById('history-records-list');
    this.btnClearAllRecords = document.getElementById('btn-clear-all-records');

    // 題庫管理 (Banks)
    this.btnNewBank = document.getElementById('btn-new-bank');
    this.btnExportBanks = document.getElementById('btn-export-banks');
    this.fileImportInput = document.getElementById('file-import-input');
    this.elBankListContainer = document.getElementById('bank-list-container');
  }

  loadSettings() {
    try {
      // 優先載入專屬設定，若無則繼承 gifted_s_settings
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS) || localStorage.getItem('gifted_s_settings');
      if (saved) {
        this.settings = Object.assign(this.settings, JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to load settings:', e);
    }
    this.applySettingsToUI();
  }

  saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(this.settings));
      // 同步共用設定至 gifted_s_settings，確保跨 App 切換時偏好一致
      const common = {
        countdownSeconds: this.settings.countdownSeconds,
        gridType: this.settings.gridType,
        gridSize: this.settings.gridSize,
        speechRate: this.settings.speechRate,
        speechVolume: this.settings.speechVolume,
        repeatTwice: !!this.settings.repeatTwice,
        voiceURI: this.settings.voiceURI,
        penOnly: this.settings.penOnly,
        soundEffects: this.settings.soundEffects
      };
      localStorage.setItem('gifted_s_settings', JSON.stringify(common));
    } catch (e) {}
    this.applySettingsToUI();
  }

  saveSettingsFromForm() {
    const inputTimer = document.getElementById('setting-timer');
    const selectGridSize = document.getElementById('setting-grid-size');
    const selectGridType = document.getElementById('setting-grid-type');
    const checkPenOnly = document.getElementById('setting-pen-only');
    const checkSound = document.getElementById('setting-sound');
    const selectRate = document.getElementById('setting-speech-rate');
    const selectVolume = document.getElementById('setting-speech-volume');
    const checkRepeatTwice = document.getElementById('setting-repeat-twice');
    const selectVoice = document.getElementById('setting-voice');
    const selectDefaultCount = document.getElementById('setting-default-count');
    const selectDefaultOrder = document.getElementById('setting-default-order');
    const selectDefaultTimer = document.getElementById('setting-default-timer');

    if (inputTimer) {
      let sec = parseInt(inputTimer.value, 10);
      if (isNaN(sec) || sec < 5) sec = 5;
      if (sec > 300) sec = 300;
      inputTimer.value = sec;
      this.settings.countdownSeconds = sec;
    }

    if (selectGridSize) this.settings.gridSize = selectGridSize.value;
    if (selectGridType) this.settings.gridType = selectGridType.value;
    if (checkPenOnly) this.settings.penOnly = checkPenOnly.checked;
    if (checkSound) this.settings.soundEffects = checkSound.checked;
    if (selectRate) this.settings.speechRate = parseFloat(selectRate.value) || 0.75;
    if (selectVolume) this.settings.speechVolume = parseFloat(selectVolume.value) || 1.0;
    if (checkRepeatTwice) this.settings.repeatTwice = !!checkRepeatTwice.checked;
    if (selectVoice) this.settings.voiceURI = selectVoice.value;
    if (selectDefaultCount) this.settings.defaultQuestionCount = selectDefaultCount.value;
    if (selectDefaultOrder) this.settings.randomOrder = (selectDefaultOrder.value === 'random');
    if (selectDefaultTimer) this.settings.timerMode = selectDefaultTimer.value;

    this.saveSettings();

    // 即刻更新當前所有田字格畫布
    this.currentCanvases.forEach(c => {
      c.options.gridType = this.settings.gridType;
      c.options.penOnly = !!this.settings.penOnly;
      c.initCanvasSize();
      c.render();
    });

    sound.playSuccess();

    // 顯示成功提示訊息
    const saveMsg = document.getElementById('save-settings-msg');
    if (saveMsg) {
      saveMsg.style.display = 'inline-flex';
      clearTimeout(this.saveMsgTimeout);
      this.saveMsgTimeout = setTimeout(() => {
        saveMsg.style.display = 'none';
      }, 3500);
    }
  }

  applySettingsToUI() {
    let sizePx = '150px';
    if (this.settings.gridSize === 'compact') sizePx = '80px';
    if (this.settings.gridSize === 'large') sizePx = '200px';
    document.documentElement.style.setProperty('--grid-size', sizePx);

    speech.setRate(this.settings.speechRate);
    speech.setVolume(this.settings.speechVolume !== undefined ? this.settings.speechVolume : 1.0);
    speech.setRepeatTwice(!!this.settings.repeatTwice);
    if (this.settings.voiceURI) {
      speech.setVoice(this.settings.voiceURI);
    }
    sound.enabled = !!this.settings.soundEffects;

    // 設定面板控制項同步
    const inputTimer = document.getElementById('setting-timer');
    const selectGridSize = document.getElementById('setting-grid-size');
    const selectGridType = document.getElementById('setting-grid-type');
    const checkPenOnly = document.getElementById('setting-pen-only');
    const checkSound = document.getElementById('setting-sound');
    const selectRate = document.getElementById('setting-speech-rate');
    const selectVolume = document.getElementById('setting-speech-volume');
    const checkRepeatTwice = document.getElementById('setting-repeat-twice');
    const selectDefaultCount = document.getElementById('setting-default-count');
    const selectDefaultOrder = document.getElementById('setting-default-order');
    const selectDefaultTimer = document.getElementById('setting-default-timer');

    if (inputTimer && document.activeElement !== inputTimer) inputTimer.value = this.settings.countdownSeconds;
    if (selectGridSize) selectGridSize.value = this.settings.gridSize;
    if (selectGridType) selectGridType.value = this.settings.gridType;
    if (checkPenOnly) checkPenOnly.checked = !!this.settings.penOnly;
    if (checkSound) checkSound.checked = !!this.settings.soundEffects;
    if (selectRate) {
      const targetRate = parseFloat(this.settings.speechRate) || 0.75;
      const options = Array.from(selectRate.options);
      let bestOpt = options[0];
      let minDiff = Infinity;
      for (const opt of options) {
        const diff = Math.abs(parseFloat(opt.value) - targetRate);
        if (diff < minDiff) {
          minDiff = diff;
          bestOpt = opt;
        }
      }
      if (bestOpt) {
        selectRate.value = bestOpt.value;
      }
    }
    if (selectVolume) selectVolume.value = String(this.settings.speechVolume || 1.0);
    if (checkRepeatTwice) checkRepeatTwice.checked = !!this.settings.repeatTwice;
    if (selectDefaultCount) selectDefaultCount.value = this.settings.defaultQuestionCount || '20';
    if (selectDefaultOrder) selectDefaultOrder.value = this.settings.randomOrder ? 'random' : 'order';
    if (selectDefaultTimer) selectDefaultTimer.value = this.settings.timerMode || 'none';

    // 同步測驗首頁 (view-start) 下拉選單為上一次/預設設定
    if (this.selectStartCount) this.selectStartCount.value = this.settings.defaultQuestionCount || '20';
    if (this.selectStartOrder) this.selectStartOrder.value = this.settings.randomOrder ? 'random' : 'order';
    if (this.selectStartTimer) this.selectStartTimer.value = this.settings.timerMode || 'none';
    if (this.selectStartZhuyinHint) this.selectStartZhuyinHint.value = this.settings.zhuyinPromptMode || 'hide';

    this.populateVoiceList();
  }

  populateVoiceList() {
    const selectVoice = document.getElementById('setting-voice');
    if (!selectVoice) return;
    const voices = speech.getChineseVoices();
    const currentVal = this.settings.voiceURI || (speech.twVoice ? speech.twVoice.voiceURI : '');

    selectVoice.innerHTML = '<option value="">自動推薦 (優先臺灣人聲)</option>';
    voices.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      if (v.voiceURI === currentVal) opt.selected = true;
      selectVoice.appendChild(opt);
    });
  }

  initTimerCallbacks() {
    this.timer.onTick = (timeVal) => {
      if (this.elTimerText) {
        this.elTimerText.textContent = this.timer.formatTime(timeVal);
      }
      if (this.timer.isCountdown && timeVal <= 10) {
        this.elTimerPill?.classList.add('warning');
      } else {
        this.elTimerPill?.classList.remove('warning');
      }
    };

    this.timer.onTimeout = () => {
      if (this.settings.timerMode === 'total') {
        alert('⏱️ 全卷測驗總時間結束！將為您自動交卷總覽檢查。');
        this.handleEnterReview();
      } else if (this.settings.timerMode === 'per_question') {
        alert('⏱️ 本題作答時間結束！自動進入下一題。');
        this.handleNextQuestion();
      }
    };
  }

  bindEvents() {
    // 頂欄分頁切換
    this.navBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playTap();
        const view = btn.dataset.view;
        if (view === 'quiz') {
          if (this.activeExam.questions.length > 0) {
            this.switchView('quiz');
          } else {
            this.showStartScreen();
          }
        } else if (view === 'records') {
          this.showRecordsScreen();
        } else if (view === 'banks') {
          this.showBanksScreen();
        } else if (view === 'settings') {
          this.switchView('settings');
        }
      });
    });

    // 測驗設定主頁 (Start)
    if (this.btnStartExam) {
      this.btnStartExam.addEventListener('click', () => {
        sound.playTap();
        this.startNewExam();
      });
    }
    if (this.btnStartFlashcard) {
      this.btnStartFlashcard.addEventListener('click', () => {
        sound.playTap();
        this.startFlashcardReview();
      });
    }
    if (this.btnViewRecordsDirect) {
      this.btnViewRecordsDirect.addEventListener('click', () => {
        sound.playTap();
        this.showRecordsScreen();
      });
    }

    // 考前翻牌複習 (Flashcard)
    if (this.elFcCard) {
      this.elFcCard.addEventListener('click', () => {
        this.toggleFlashcardFlip();
      });
      this.elFcCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleFlashcardFlip();
        }
      });
    }
    if (this.btnFcFlip) {
      this.btnFcFlip.addEventListener('click', () => {
        this.toggleFlashcardFlip();
      });
    }
    if (this.btnFcPlayFront) {
      this.btnFcPlayFront.addEventListener('click', (e) => {
        e.stopPropagation();
        this.playFlashcardVoice();
      });
    }
    if (this.btnFcHintZhuyin) {
      this.btnFcHintZhuyin.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playTap();
        this.flashcardState.showFrontZhuyin = !this.flashcardState.showFrontZhuyin;
        this.renderFlashcard(false);
      });
    }
    if (this.btnFcPlayBack) {
      this.btnFcPlayBack.addEventListener('click', (e) => {
        e.stopPropagation();
        this.playFlashcardVoice();
      });
    }
    if (this.btnFcPrev) {
      this.btnFcPrev.addEventListener('click', () => {
        sound.playTap();
        if (this.flashcardState.currentIndex > 0) {
          this.flashcardState.currentIndex -= 1;
          this.flashcardState.isFlipped = false;
          this.flashcardState.isCompleted = false;
          this.resetFlashcardToFrontInstant();
          this.renderFlashcard(true);
        }
      });
    }
    if (this.btnFcNext) {
      this.btnFcNext.addEventListener('click', () => {
        sound.playTap();
        this.advanceFlashcard();
      });
    }
    if (this.btnFcMarkUnfamiliar) {
      this.btnFcMarkUnfamiliar.addEventListener('click', () => {
        sound.playTap();
        const word = this.flashcardState.cards[this.flashcardState.currentIndex];
        if (!word) return;
        if (this.flashcardState.unfamiliarSet.has(word)) {
          this.flashcardState.unfamiliarSet.delete(word);
        } else {
          this.flashcardState.unfamiliarSet.add(word);
        }
        this.renderFlashcard(false);
      });
    }
    if (this.btnFcMarkKnown) {
      this.btnFcMarkKnown.addEventListener('click', () => {
        sound.playTap();
        const word = this.flashcardState.cards[this.flashcardState.currentIndex];
        if (!word) return;
        this.flashcardState.unfamiliarSet.delete(word);
        this.flashcardState.reviewedSet.add(word);
        this.advanceFlashcard();
      });
    }
    if (this.btnFcShuffle) {
      this.btnFcShuffle.addEventListener('click', () => {
        sound.playTap();
        this.reshuffleAllFlashcards();
      });
    }
    if (this.btnFcRestartShuffle) {
      this.btnFcRestartShuffle.addEventListener('click', () => {
        sound.playTap();
        this.reshuffleAllFlashcards();
      });
    }
    if (this.btnFcReviewUnfamiliar) {
      this.btnFcReviewUnfamiliar.addEventListener('click', () => {
        sound.playTap();
        const list = Array.from(this.flashcardState.unfamiliarSet);
        if (list.length === 0) return;
        this.flashcardState.cards = this.shuffleWords(list);
        this.flashcardState.currentIndex = 0;
        this.flashcardState.isFlipped = false;
        this.flashcardState.isCompleted = false;
        this.resetFlashcardToFrontInstant();
        this.renderFlashcard(true);
      });
    }
    if (this.btnFcBackStart) {
      this.btnFcBackStart.addEventListener('click', () => {
        sound.playTap();
        this.showStartScreen();
      });
    }
    if (this.btnFcGoExam) {
      this.btnFcGoExam.addEventListener('click', () => {
        sound.playTap();
        this.startNewExam();
      });
    }

    // 聽寫作答區 (Quiz)
    if (this.btnPlayVoice) {
      this.btnPlayVoice.addEventListener('click', () => {
        this.handlePlayVoice();
      });
    }

    if (this.btnClearCanvas) {
      this.btnClearCanvas.addEventListener('click', () => {
        sound.playTap();
        this.currentCanvases.forEach(c => c.clear());
      });
    }

    if (this.btnUndoStroke) {
      this.btnUndoStroke.addEventListener('click', () => {
        sound.playTap();
        this.currentCanvases.forEach(c => c.undo());
      });
    }

    if (this.btnQuizPrev) {
      this.btnQuizPrev.addEventListener('click', () => {
        sound.playTap();
        if (this.activeExam.currentIndex > 0) {
          this.saveCurrentQuestionHandwriting();
          this.loadQuestion(this.activeExam.currentIndex - 1);
        }
      });
    }

    if (this.btnQuizNext) {
      this.btnQuizNext.addEventListener('click', () => {
        sound.playTap();
        this.handleNextQuestion();
      });
    }

    if (this.btnQuizSubmitHead) {
      this.btnQuizSubmitHead.addEventListener('click', () => {
        sound.playTap();
        this.handleEnterReview();
      });
    }

    if (this.btnFinishEdit) {
      this.btnFinishEdit.addEventListener('click', () => {
        sound.playTap();
        this.saveCurrentQuestionHandwriting();
        this.handleEnterReview();
      });
    }

    // 交卷總覽 (Review)
    if (this.btnReviewBack) {
      this.btnReviewBack.addEventListener('click', () => {
        sound.playTap();
        this.switchView('quiz');
        this.loadQuestion(this.activeExam.currentIndex);
      });
    }

    if (this.btnConfirmSubmit) {
      this.btnConfirmSubmit.addEventListener('click', () => {
        sound.playTap();
        this.handleConfirmSubmit();
      });
    }

    // 逐題批改 (Grading)
    if (this.btnFinishGrading) {
      this.btnFinishGrading.addEventListener('click', () => {
        sound.playTap();
        this.finishGradingAndSave();
      });
    }

    // 結算結果 (Result)
    if (this.btnRetestWrongWords) {
      this.btnRetestWrongWords.addEventListener('click', () => {
        sound.playTap();
        this.retestWrongWords();
      });
    }

    if (this.btnRetestAll) {
      this.btnRetestAll.addEventListener('click', () => {
        sound.playTap();
        this.startNewExam();
      });
    }

    if (this.btnViewRecordsFromResult) {
      this.btnViewRecordsFromResult.addEventListener('click', () => {
        sound.playTap();
        this.showRecordsScreen();
      });
    }

    // 歷次紀錄 (Records)
    if (this.btnClearAllRecords) {
      this.btnClearAllRecords.addEventListener('click', () => {
        if (confirm('確定要清空所有的測驗歷史紀錄嗎？清空後無法復原。')) {
          sound.playTap();
          recordsManager.clearAll();
          this.showRecordsScreen();
        }
      });
    }

    // 題庫管理按鈕
    if (this.btnNewBank) {
      this.btnNewBank.addEventListener('click', () => this.handleNewBankModal());
    }
    if (this.btnExportBanks) {
      this.btnExportBanks.addEventListener('click', () => bankManager.exportJSON());
    }
    if (this.fileImportInput) {
      this.fileImportInput.addEventListener('change', (e) => this.handleImportBanks(e));
    }

    // 儲存設定按鈕 (使用者建議 1：設定好之後，要有儲存按鈕)
    const btnSaveSettings = document.getElementById('btn-save-settings');
    if (btnSaveSettings) {
      btnSaveSettings.addEventListener('click', () => {
        this.saveSettingsFromForm();
      });
    }

    // 試聽發音按鈕
    const btnTestVoice = document.getElementById('btn-test-voice');
    if (btnTestVoice) {
      btnTestVoice.addEventListener('click', () => {
        sound.playTap();
        const selectVoice = document.getElementById('setting-voice');
        if (selectVoice && selectVoice.value) {
          speech.setVoice(selectVoice.value);
        }
        const selectRate = document.getElementById('setting-speech-rate');
        if (selectRate) {
          speech.setRate(parseFloat(selectRate.value) || 0.75);
        }
        const selectVolume = document.getElementById('setting-speech-volume');
        if (selectVolume) {
          speech.setVolume(parseFloat(selectVolume.value) || 1.0);
        }
        speech.speak('這是國語生字聽寫測驗的標準發音測試。', null, null, { singlePlay: true });
      });
    }

    // 設定表單各控制項變更時自動同步
    const inputTimer = document.getElementById('setting-timer');
    if (inputTimer) {
      inputTimer.addEventListener('change', (e) => {
        const val = parseInt(e.target.value, 10);
        if (val >= 5 && val <= 300) {
          this.settings.countdownSeconds = val;
          this.saveSettings();
        }
      });
    }

    const selectGridSize = document.getElementById('setting-grid-size');
    if (selectGridSize) {
      selectGridSize.addEventListener('change', (e) => {
        this.settings.gridSize = e.target.value;
        this.saveSettings();
      });
    }

    const selectGridType = document.getElementById('setting-grid-type');
    if (selectGridType) {
      selectGridType.addEventListener('change', (e) => {
        this.settings.gridType = e.target.value;
        this.saveSettings();
      });
    }

    const checkPenOnly = document.getElementById('setting-pen-only');
    if (checkPenOnly) {
      checkPenOnly.addEventListener('change', (e) => {
        this.settings.penOnly = e.target.checked;
        this.saveSettings();
      });
    }

    const checkSound = document.getElementById('setting-sound');
    if (checkSound) {
      checkSound.addEventListener('change', (e) => {
        this.settings.soundEffects = e.target.checked;
        this.saveSettings();
      });
    }

    const selectRate = document.getElementById('setting-speech-rate');
    if (selectRate) {
      selectRate.addEventListener('change', (e) => {
        this.settings.speechRate = parseFloat(e.target.value) || 0.75;
        this.saveSettings();
      });
    }

    const selectVolume = document.getElementById('setting-speech-volume');
    if (selectVolume) {
      selectVolume.addEventListener('change', (e) => {
        this.settings.speechVolume = parseFloat(e.target.value) || 1.0;
        this.saveSettings();
      });
    }

    const checkRepeatTwice = document.getElementById('setting-repeat-twice');
    if (checkRepeatTwice) {
      checkRepeatTwice.addEventListener('change', (e) => {
        this.settings.repeatTwice = !!e.target.checked;
        this.saveSettings();
      });
    }

    const selectVoice = document.getElementById('setting-voice');
    if (selectVoice) {
      selectVoice.addEventListener('change', (e) => {
        this.settings.voiceURI = e.target.value;
        this.saveSettings();
      });
    }

    const selectDefaultCount = document.getElementById('setting-default-count');
    if (selectDefaultCount) {
      selectDefaultCount.addEventListener('change', (e) => {
        this.settings.defaultQuestionCount = e.target.value;
        this.saveSettings();
      });
    }

    const selectDefaultOrder = document.getElementById('setting-default-order');
    if (selectDefaultOrder) {
      selectDefaultOrder.addEventListener('change', (e) => {
        this.settings.randomOrder = (e.target.value === 'random');
        this.saveSettings();
      });
    }

    const selectDefaultTimer = document.getElementById('setting-default-timer');
    if (selectDefaultTimer) {
      selectDefaultTimer.addEventListener('change', (e) => {
        this.settings.timerMode = e.target.value;
        this.saveSettings();
      });
    }
  }

  switchView(viewName) {
    speech.stop();
    Object.keys(this.views).forEach(key => {
      if (this.views[key]) {
        this.views[key].classList.toggle('active', key === viewName);
      }
    });

    this.navBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
  }

  // ================= 測驗主頁與準備 =================
  showStartScreen() {
    this.switchView('start');

    // 填充題庫下拉選單
    if (this.selectStartBank) {
      const banks = bankManager.getBanks();
      const activeBank = bankManager.getActiveBank();
      this.selectStartBank.innerHTML = '';
      banks.forEach(b => {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = `${b.name} (${b.words.length}字詞)`;
        if (activeBank && activeBank.id === b.id) opt.selected = true;
        this.selectStartBank.appendChild(opt);
      });
    }

    // 每次開啟時，精確還原上一次的設定 (使用者建議 2)
    if (this.selectStartCount) {
      this.selectStartCount.value = this.settings.defaultQuestionCount || '20';
    }
    if (this.selectStartOrder) {
      this.selectStartOrder.value = this.settings.randomOrder ? 'random' : 'order';
    }
    if (this.selectStartTimer) {
      this.selectStartTimer.value = this.settings.timerMode || 'none';
    }
    if (this.selectStartZhuyinHint) {
      this.selectStartZhuyinHint.value = this.settings.zhuyinPromptMode || 'hide';
    }
  }

  startNewExam(customWords = null, customBankName = null) {
    let words = [];
    let bankName = '';

    if (customWords && customWords.length > 0) {
      words = [...customWords];
      bankName = customBankName || '錯題重測專區';
    } else {
      const bankId = this.selectStartBank ? this.selectStartBank.value : null;
      if (bankId) bankManager.setActiveBank(bankId);
      const bank = bankManager.getActiveBank();

      if (!bank || !bank.words || bank.words.length === 0) {
        alert('選擇的題庫沒有生字，請先至「題庫管理」新增生字詞語！');
        this.showBanksScreen();
        return;
      }

      bankName = bank.name;
      words = [...bank.words];

      // 順序或隨機 (自動儲存當前設定，下次開啟保持)
      const isRandom = this.selectStartOrder ? (this.selectStartOrder.value === 'random') : this.settings.randomOrder;
      this.settings.randomOrder = isRandom;

      if (isRandom) {
        for (let i = words.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [words[i], words[j]] = [words[j], words[i]];
        }
      }

      // 題數截取 (自動儲存當前設定，下次開啟保持)
      const countVal = this.selectStartCount ? this.selectStartCount.value : '20';
      this.settings.defaultQuestionCount = countVal;

      if (countVal !== 'all') {
        const limit = parseInt(countVal, 10) || 20;
        if (words.length > limit) {
          words = words.slice(0, limit);
        }
      }

      // 計時模式選擇 (自動儲存當前設定，下次開啟保持)
      const timerMode = this.selectStartTimer ? this.selectStartTimer.value : this.settings.timerMode;
      this.settings.timerMode = timerMode;

      // 作答注音提示模式 (自動儲存當前設定)
      const zhuyinPromptMode = this.selectStartZhuyinHint ? this.selectStartZhuyinHint.value : this.settings.zhuyinPromptMode;
      this.settings.zhuyinPromptMode = zhuyinPromptMode;

      // 自動持久化儲存偏好
      this.saveSettings();
    }

    // 初始化測驗題目結構 (保留 rawWord 支援自訂注音覆寫語法，如 銀行(ㄧㄣˊ ㄏㄤˊ))
    this.activeExam = {
      bankName: bankName,
      questions: words.map((w, idx) => {
        const parsed = zhuyinHelper.parseWordEntry(w);
        const displayWord = parsed.word || w;
        return {
          index: idx,
          rawWord: w,
          word: displayWord,
          chars: Array.from(displayWord),
          strokes: [], // 每個字的筆劃陣列
          hasWritten: false,
          snapshot: null,
          isCorrect: true // 批改時預設正確
        };
      }),
      currentIndex: 0,
      isEditingFromReview: false,
      startTime: Date.now(),
      totalTimeSec: 0
    };

    // 計時器設定
    const timerMode = this.selectStartTimer ? this.selectStartTimer.value : this.settings.timerMode;
    this.settings.timerMode = timerMode;

    if (timerMode === 'total') {
      const totalSec = (this.settings.totalMinutes || 10) * 60;
      this.timer.setMode(totalSec, true);
      this.timer.start();
    } else if (timerMode === 'per_question') {
      this.timer.setMode(this.settings.countdownSeconds || 30, true);
    } else {
      // 不限時 (正向計時)
      this.timer.setMode(0, false);
      this.timer.start();
    }

    if (this.elQuizBankBadge) {
      this.elQuizBankBadge.textContent = bankName;
    }

    this.switchView('quiz');
    this.loadQuestion(0);
  }

  // ================= 聽寫作答階段 (Quiz) =================
  loadQuestion(index) {
    if (index < 0 || index >= this.activeExam.questions.length) return;
    this.activeExam.currentIndex = index;
    const q = this.activeExam.questions[index];
    const total = this.activeExam.questions.length;

    // 更新進度與按鈕文字
    if (this.elQuizProgress) {
      this.elQuizProgress.textContent = `第 ${index + 1} 題 / 共 ${total} 題`;
    }

    if (this.btnQuizPrev) {
      this.btnQuizPrev.disabled = (index === 0);
    }

    if (this.btnQuizNext) {
      this.btnQuizNext.textContent = (index === total - 1) ? '檢查交卷 📋' : '下一題 ➔';
    }

    // 檢查是否為修改模式
    if (this.activeExam.isEditingFromReview) {
      this.elEditingBanner?.classList.add('visible');
      if (this.elEditingQNum) this.elEditingQNum.textContent = index + 1;
    } else {
      this.elEditingBanner?.classList.remove('visible');
    }

    // 更新題目導航滑動列
    this.renderPillStrip();

    // 看注音寫國字提示
    if (this.elQuizZhuyinPrompt) {
      if (this.settings.zhuyinPromptMode === 'show') {
        this.elQuizZhuyinPrompt.innerHTML = zhuyinHelper.renderZhuyinOnlyHTML(q.rawWord || q.word, 'zy-size-md');
        this.elQuizZhuyinPrompt.style.display = 'flex';
      } else {
        this.elQuizZhuyinPrompt.innerHTML = '';
        this.elQuizZhuyinPrompt.style.display = 'none';
      }
    }

    // 構建手寫田字格＋注音格
    this.elGridContainer.innerHTML = '';
    this.currentCanvases = [];

    q.chars.forEach((char, charIdx) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'tian-cell-wrapper';

      const box = document.createElement('div');
      box.className = 'tian-canvas-box';

      const canvasEl = document.createElement('canvas');
      canvasEl.className = 'handwriting-canvas';

      box.appendChild(canvasEl);
      wrapper.appendChild(box);

      if (q.chars.length > 1) {
        const badge = document.createElement('span');
        badge.className = 'cell-index-badge';
        badge.textContent = `第 ${charIdx + 1} 字`;
        wrapper.appendChild(badge);
      }

      this.elGridContainer.appendChild(wrapper);

      // 實例化田字格
      const tianCanvas = new TianZiGeCanvas(canvasEl, {
        gridType: this.settings.gridType,
        penOnly: !!this.settings.penOnly,
        onStrokeEnd: () => {
          q.hasWritten = true;
          this.updateCurrentPillStatus();
        }
      });

      // 若該字先前已有暫存筆劃，完整復原！
      if (q.strokes && q.strokes[charIdx]) {
        tianCanvas.setStrokes(q.strokes[charIdx]);
      }

      this.currentCanvases.push(tianCanvas);
    });

    // 尺寸校正
    setTimeout(() => {
      this.currentCanvases.forEach(c => {
        c.initCanvasSize();
        c.render();
      });
    }, 40);

    // 單題倒數計時器重置
    if (this.settings.timerMode === 'per_question') {
      this.timer.reset();
      this.timer.start();
    }
  }

  saveCurrentQuestionHandwriting() {
    const q = this.activeExam.questions[this.activeExam.currentIndex];
    if (!q) return;

    // 提取筆劃
    q.strokes = this.currentCanvases.map(c => c.getStrokes());
    q.hasWritten = this.currentCanvases.some(c => c.hasContent());

    // 產生合併縮圖以供總覽與評分展示
    q.snapshot = this.generateCompositeSnapshot();
  }

  generateCompositeSnapshot() {
    if (!this.currentCanvases || this.currentCanvases.length === 0) return null;
    if (this.currentCanvases.length === 1) {
      return this.currentCanvases[0].toDataURL();
    }

    try {
      const offCanvas = document.createElement('canvas');
      const offCtx = offCanvas.getContext('2d');
      const firstCanvas = this.currentCanvases[0].canvas;
      const w = firstCanvas.width;
      const h = firstCanvas.height;
      const gap = 14;

      offCanvas.width = (w * this.currentCanvases.length) + (gap * (this.currentCanvases.length - 1));
      offCanvas.height = h;

      this.currentCanvases.forEach((c, idx) => {
        offCtx.drawImage(c.canvas, idx * (w + gap), 0);
      });

      return offCanvas.toDataURL('image/png');
    } catch (e) {
      return this.currentCanvases[0].toDataURL();
    }
  }

  renderPillStrip() {
    if (!this.elPillStrip) return;
    this.elPillStrip.innerHTML = '';

    this.activeExam.questions.forEach((q, idx) => {
      const pill = document.createElement('div');
      pill.className = `exam-pill ${idx === this.activeExam.currentIndex ? 'active' : ''} ${q.hasWritten ? 'written' : ''}`;
      pill.textContent = idx + 1;

      pill.addEventListener('click', () => {
        sound.playTap();
        this.saveCurrentQuestionHandwriting();
        this.loadQuestion(idx);
      });

      this.elPillStrip.appendChild(pill);
    });

    // 自動捲動至當前題號
    const activePill = this.elPillStrip.children[this.activeExam.currentIndex];
    if (activePill) {
      activePill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  updateCurrentPillStatus() {
    if (!this.elPillStrip) return;
    const activePill = this.elPillStrip.children[this.activeExam.currentIndex];
    if (activePill) {
      activePill.classList.add('written');
    }
  }

  handlePlayVoice() {
    const q = this.activeExam.questions[this.activeExam.currentIndex];
    if (!q) return;

    this.btnPlayVoice?.classList.add('speaking');
    speech.speak(
      q.word,
      () => this.btnPlayVoice?.classList.add('speaking'),
      () => this.btnPlayVoice?.classList.remove('speaking')
    );
  }

  handleNextQuestion() {
    this.saveCurrentQuestionHandwriting();

    if (this.activeExam.currentIndex < this.activeExam.questions.length - 1) {
      this.loadQuestion(this.activeExam.currentIndex + 1);
    } else {
      // 最後一題點擊 -> 進入交卷總覽
      this.handleEnterReview();
    }
  }

  // ================= 流程 1 & 2: 交卷前總覽與個別修改 =================
  handleEnterReview() {
    this.saveCurrentQuestionHandwriting();
    this.activeExam.isEditingFromReview = false;
    this.switchView('review');

    const total = this.activeExam.questions.length;
    const writtenCount = this.activeExam.questions.filter(q => q.hasWritten).length;
    const unwrittenCount = total - writtenCount;

    if (this.elReviewStatBadge) {
      this.elReviewStatBadge.textContent = `已完成：${writtenCount} / ${total} 題`;
      if (unwrittenCount > 0) {
        this.elReviewStatBadge.style.borderColor = '#fdba74';
        this.elReviewStatBadge.style.color = '#c2410c';
      } else {
        this.elReviewStatBadge.style.borderColor = '#86efac';
        this.elReviewStatBadge.style.color = '#166534';
      }
    }

    if (this.elReviewGrid) {
      this.elReviewGrid.innerHTML = '';

      this.activeExam.questions.forEach((q, idx) => {
        const card = document.createElement('div');
        card.className = `review-card ${q.hasWritten ? '' : 'unwritten'}`;

        card.innerHTML = `
          <div class="review-card-top">
            <span class="review-card-idx">第 ${idx + 1} 題</span>
            <span class="review-status-pill ${q.hasWritten ? 'written' : 'unwritten'}">
              ${q.hasWritten ? '✅ 已書寫' : '⚠️ 未書寫'}
            </span>
          </div>
          <div class="review-canvas-container">
            ${q.snapshot 
              ? `<img src="${q.snapshot}" class="review-canvas-img" alt="第${idx + 1}題手寫字跡">` 
              : '<span class="review-empty-text">未書寫筆跡</span>'}
          </div>
          <button class="btn-card-modify" data-index="${idx}">
            <span>✏️ 修改此題</span>
          </button>
        `;

        const btnModify = card.querySelector('.btn-card-modify');
        btnModify.addEventListener('click', () => {
          sound.playTap();
          this.activeExam.isEditingFromReview = true;
          this.switchView('quiz');
          this.loadQuestion(idx);
        });

        this.elReviewGrid.appendChild(card);
      });
    }
  }

  // ================= 流程 3: 確定交卷後批改評分 =================
  handleConfirmSubmit() {
    const unwrittenCount = this.activeExam.questions.filter(q => !q.hasWritten).length;
    if (unwrittenCount > 0) {
      if (!confirm(`尚有 ${unwrittenCount} 題未書寫筆跡，確定要交卷評分嗎？`)) {
        return;
      }
    }

    // 停止計時
    this.timer.stop();
    this.activeExam.totalTimeSec = Math.max(1, Math.round((Date.now() - this.activeExam.startTime) / 1000));

    this.showGradingScreen();
  }

  showGradingScreen() {
    this.switchView('grading');
    this.updateGradingScoreBanner();

    if (this.elGradingList) {
      this.elGradingList.innerHTML = '';

      this.activeExam.questions.forEach((q, idx) => {
        const card = document.createElement('div');
        card.className = `grading-card ${q.isCorrect ? 'is-correct' : 'is-wrong'}`;

        card.innerHTML = `
          <div class="grading-card-top">
            <span class="grading-card-idx">第 ${idx + 1} 題</span>
            <button class="tool-btn btn-pronounce" style="padding: 4px 10px; font-size: 0.85rem;" data-word="${q.word}">
              <span>🔊 聽發音</span>
            </button>
          </div>
          <div class="grading-content-row">
            <!-- 標準答案 (楷體國字＋臺灣注音) -->
            <div class="grading-box">
              <span class="grading-box-label">標準國字與臺灣注音</span>
              <span class="grading-standard-word font-kai">${zhuyinHelper.renderWordWithZhuyinHTML(q.rawWord || q.word, 'zy-size-lg')}</span>
            </div>
            <!-- 學生手寫字跡 -->
            <div class="grading-box">
              <span class="grading-box-label">學生手寫筆跡</span>
              ${q.snapshot 
                ? `<img src="${q.snapshot}" class="grading-handwriting-img" alt="手寫筆劃">`
                : '<span style="color: #94a3b8; font-weight: 600;">未作答</span>'}
            </div>
          </div>
          <div class="grading-actions-row">
            <button class="btn-grade-opt correct ${q.isCorrect ? 'active' : ''}" data-index="${idx}">
              <span>✔ 正確</span>
            </button>
            <button class="btn-grade-opt wrong ${!q.isCorrect ? 'active' : ''}" data-index="${idx}">
              <span>✖ 打叉</span>
            </button>
          </div>
        `;

        // 發音按鈕
        const btnVoice = card.querySelector('.btn-pronounce');
        btnVoice.addEventListener('click', () => {
          speech.speak(q.word);
        });

        // 評分按鈕 (打勾 / 打叉)
        const btnCorrect = card.querySelector('.btn-grade-opt.correct');
        const btnWrong = card.querySelector('.btn-grade-opt.wrong');

        btnCorrect.addEventListener('click', () => {
          sound.playCorrect();
          q.isCorrect = true;
          btnCorrect.classList.add('active');
          btnWrong.classList.remove('active');
          card.classList.add('is-correct');
          card.classList.remove('is-wrong');
          this.updateGradingScoreBanner();
        });

        btnWrong.addEventListener('click', () => {
          sound.playWrong();
          q.isCorrect = false;
          btnWrong.classList.add('active');
          btnCorrect.classList.remove('active');
          card.classList.add('is-wrong');
          card.classList.remove('is-correct');
          this.updateGradingScoreBanner();
        });

        this.elGradingList.appendChild(card);
      });
    }
  }

  updateGradingScoreBanner() {
    const total = this.activeExam.questions.length;
    const correctCount = this.activeExam.questions.filter(q => q.isCorrect).length;
    const wrongCount = total - correctCount;
    const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    if (this.elGradingLiveScore) {
      this.elGradingLiveScore.textContent = `目前得分: ${scorePct} 分`;
    }
    if (this.elGradeCorrectCount) {
      this.elGradeCorrectCount.textContent = `✔ 正確: ${correctCount} 題`;
    }
    if (this.elGradeWrongCount) {
      this.elGradeWrongCount.textContent = `✖ 打叉: ${wrongCount} 題`;
    }
  }

  // ================= 流程 4: 評分完成並記錄打叉錯題 =================
  finishGradingAndSave() {
    const total = this.activeExam.questions.length;
    const correctCount = this.activeExam.questions.filter(q => q.isCorrect).length;
    const wrongQuestions = this.activeExam.questions.filter(q => !q.isCorrect);
    const wrongWords = wrongQuestions.map(q => q.word);
    const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    // 持久化保存至 LocalStorage (依指示：不存筆跡圖片，只記錄該題文字與對錯狀態！)
    recordsManager.addRecord({
      bankName: this.activeExam.bankName,
      totalCount: total,
      correctCount: correctCount,
      wrongCount: wrongWords.length,
      score: scorePct,
      wrongWords: wrongWords,
      items: this.activeExam.questions.map(q => ({
        word: q.word,
        isCorrect: q.isCorrect
      }))
    });

    this.showResultScreen(scorePct, correctCount, total, wrongWords);
  }

  showResultScreen(scorePct, correctCount, total, wrongWords) {
    this.switchView('result');

    if (scorePct === 100) {
      sound.playFanfare();
    } else if (scorePct >= 80) {
      sound.playSuccess();
    } else {
      sound.playCorrect();
    }

    if (this.elResultScoreNum) this.elResultScoreNum.textContent = `${scorePct} 分`;
    if (this.elResultTotalCount) this.elResultTotalCount.textContent = `共 ${total} 題`;
    if (this.elResultCorrectCount) this.elResultCorrectCount.textContent = `答對 ${correctCount} 題`;
    if (this.elResultWrongCount) this.elResultWrongCount.textContent = `打叉 ${wrongWords.length} 題`;
    if (this.elResultTimeSpent) this.elResultTimeSpent.textContent = `用時 ${this.activeExam.totalTimeSec} 秒`;

    if (this.elResultScorePraise) {
      if (scorePct === 100) {
        this.elResultScorePraise.textContent = '🌟 太厲害了！滿分全對，字跡工整無懈可擊！';
      } else if (scorePct >= 80) {
        this.elResultScorePraise.textContent = '👏 表現優異！把打叉的生字多看一眼就更棒了！';
      } else {
        this.elResultScorePraise.textContent = '💪 繼續加油！多練習幾次一定會越來越熟練！';
      }
    }

    // 錯題文字呈現
    if (this.elWrongWordsContainer) {
      this.elWrongWordsContainer.innerHTML = '';

      if (wrongWords.length === 0) {
        this.elWrongWordsContainer.innerHTML = `
          <div class="no-wrong-box">
            🎉 恭喜！本次測驗全對，完全沒有打叉的錯字！
          </div>
        `;
        if (this.btnRetestWrongWords) this.btnRetestWrongWords.style.display = 'none';
      } else {
        const grid = document.createElement('div');
        grid.className = 'wrong-words-grid';

        wrongWords.forEach(w => {
          const chip = document.createElement('span');
          chip.className = 'wrong-word-chip font-kai';
          chip.innerHTML = `<span>❌</span>${zhuyinHelper.renderWordWithZhuyinHTML(w, 'zy-size-sm')}`;
          grid.appendChild(chip);
        });

        this.elWrongWordsContainer.appendChild(grid);

        if (this.btnRetestWrongWords) {
          this.btnRetestWrongWords.style.display = 'inline-flex';
          this.btnRetestWrongWords.textContent = `🎯 立即測驗本次錯題 (共 ${wrongWords.length} 題)`;
        }
      }
    }
  }

  retestWrongWords(customList = null) {
    const wrongWords = customList || this.activeExam.questions.filter(q => !q.isCorrect).map(q => q.word);
    if (wrongWords.length === 0) {
      alert('沒有錯題需要重測！');
      return;
    }

    this.startNewExam(wrongWords, `錯題專項測驗 (${wrongWords.length}題)`);
  }

  // ================= 歷次紀錄與錯題本 =================
  showRecordsScreen() {
    this.switchView('records');
    const stats = recordsManager.getOverallStats();

    if (this.elStatTotalTests) this.elStatTotalTests.textContent = stats.totalTests;
    if (this.elStatAvgScore) this.elStatAvgScore.textContent = `${stats.avgScore} 分`;
    if (this.elStatTotalWrong) this.elStatTotalWrong.textContent = `${stats.totalWrongCount} 題`;

    // 高頻易錯字排行榜
    if (this.elRankingWrap) {
      this.elRankingWrap.innerHTML = '';
      const topWrongs = recordsManager.getTopWrongWords(12);

      if (topWrongs.length === 0) {
        this.elRankingWrap.innerHTML = '<span style="color: #94a3b8; font-weight: 600;">尚無錯題紀錄，繼續保持！</span>';
      } else {
        topWrongs.forEach(item => {
          const pill = document.createElement('div');
          pill.className = 'ranking-pill';
          pill.innerHTML = `
            <span class="font-kai">${item.word}</span>
            <span class="ranking-count-tag">${item.count}次</span>
          `;
          this.elRankingWrap.appendChild(pill);
        });
      }
    }

    // 歷次詳細測驗清單
    if (this.elHistoryList) {
      this.elHistoryList.innerHTML = '';
      const records = recordsManager.getRecords();

      if (records.length === 0) {
        this.elHistoryList.innerHTML = `
          <div style="text-align: center; padding: 40px; color: #94a3b8; font-weight: 600;">
            目前尚無歷次測驗紀錄，點擊「聽寫測驗」開始第一回測驗吧！
          </div>
        `;
        return;
      }

      records.forEach(rec => {
        const card = document.createElement('div');
        card.className = 'history-record-card';

        let badgeClass = 'good';
        if (rec.score === 100) badgeClass = 'perfect';
        if (rec.score < 80) badgeClass = 'warn';

        const wrongPillsHtml = (rec.wrongWords && rec.wrongWords.length > 0)
          ? rec.wrongWords.map(w => `<span class="record-wrong-pill font-kai">❌ ${w}</span>`).join('')
          : '<span style="color: #16a34a; font-weight: 700; font-size: 0.95rem;">💯 全對無打叉</span>';

        card.innerHTML = `
          <div class="record-top-row">
            <div>
              <span class="record-date">${rec.dateStr}</span>
              <span class="record-bank" style="margin-left: 8px;">${rec.bankName}</span>
            </div>
            <span class="record-score-badge ${badgeClass}">${rec.score} 分 (${rec.correctCount}/${rec.totalCount})</span>
          </div>
          <div class="record-wrong-words-box">
            <span class="record-wrong-label">錯題紀錄：</span>
            ${wrongPillsHtml}
          </div>
          <div class="record-actions-row">
            ${(rec.wrongWords && rec.wrongWords.length > 0) 
              ? `<button class="tool-btn btn-retest-rec" style="font-size: 0.85rem; padding: 5px 12px; color: var(--primary);">
                   <span>🎯 重練這筆錯題</span>
                 </button>` 
              : ''}
            <button class="tool-btn danger btn-delete-rec" style="font-size: 0.85rem; padding: 5px 12px;">
              <span>🗑️ 刪除紀錄</span>
            </button>
          </div>
        `;

        const btnDel = card.querySelector('.btn-delete-rec');
        btnDel.addEventListener('click', () => {
          if (confirm('確定要刪除這筆紀錄嗎？')) {
            sound.playTap();
            recordsManager.deleteRecord(rec.id);
            this.showRecordsScreen();
          }
        });

        const btnRetest = card.querySelector('.btn-retest-rec');
        if (btnRetest) {
          btnRetest.addEventListener('click', () => {
            sound.playTap();
            this.retestWrongWords(rec.wrongWords);
          });
        }

        this.elHistoryList.appendChild(card);
      });
    }
  }

  // ================= 題庫管理 (Banks) =================
  showBanksScreen() {
    this.switchView('banks');
    this.renderBankList();
  }

  renderBankList() {
    if (!this.elBankListContainer) return;
    this.elBankListContainer.innerHTML = '';

    const banks = bankManager.getBanks();
    const activeBank = bankManager.getActiveBank();

    banks.forEach(bank => {
      const card = document.createElement('div');
      card.className = `bank-card ${activeBank && activeBank.id === bank.id ? 'active' : ''}`;

      card.innerHTML = `
        <div>
          <div class="bank-title-row">
            <span class="bank-name">${bank.name}</span>
            <span class="bank-badge">${bank.words.length} 題</span>
          </div>
          <p class="bank-words-preview font-kai" style="margin-top: 10px;">${bank.words.join('、')}</p>
        </div>
        <div style="display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px;">
          <button class="tool-btn btn-edit-bank">編輯</button>
          <button class="tool-btn danger btn-del-bank">刪除</button>
          <button class="tool-btn primary btn-select-bank">${activeBank && activeBank.id === bank.id ? '目前使用' : '選用'}</button>
        </div>
      `;

      card.querySelector('.btn-select-bank').addEventListener('click', () => {
        sound.playTap();
        bankManager.setActiveBank(bank.id);
        this.renderBankList();
      });

      card.querySelector('.btn-edit-bank').addEventListener('click', () => {
        sound.playTap();
        this.handleEditBankModal(bank);
      });

      card.querySelector('.btn-del-bank').addEventListener('click', () => {
        sound.playTap();
        if (confirm(`確定要刪除題庫「${bank.name}」嗎？`)) {
          bankManager.deleteBank(bank.id);
          this.renderBankList();
        }
      });

      this.elBankListContainer.appendChild(card);
    });
  }

  handleNewBankModal() {
    const name = prompt('請輸入新題庫名稱：', '自訂生字題庫');
    if (!name) return;

    const rawWords = prompt('請輸入生字或詞語（每個詞語以空格、逗號或換行隔開）：\n例如：學校 老師 同學 讀書');
    if (!rawWords) return;

    const newBank = bankManager.addBank(name, rawWords);
    if (newBank) {
      alert(`已成功建立「${newBank.name}」，共 ${newBank.words.length} 題！`);
      this.renderBankList();
    } else {
      alert('建立失敗，生字內容不可為空！');
    }
  }

  handleEditBankModal(bank) {
    const name = prompt('修改題庫名稱：', bank.name);
    if (!name) return;

    const rawWords = prompt('修改詞語（以空格、逗號或換行隔開）：', bank.words.join(' '));
    if (!rawWords) return;

    if (bankManager.updateBank(bank.id, name, rawWords)) {
      alert('題庫更新成功！');
      this.renderBankList();
    }
  }

  handleImportBanks(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (bankManager.importJSON(event.target.result)) {
        alert('題庫匯入成功！');
        this.renderBankList();
      } else {
        alert('匯入失敗，請確認檔案格式是否為合法的 JSON 題庫檔案。');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  }

  // ================= 考前隨機翻牌複習 (Flashcard) =================
  shuffleWords(words) {
    const arr = [...words];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  resetFlashcardToFrontInstant() {
    this.flashcardState.showFrontZhuyin = false;
    if (this.elFcFrontZhuyinHint) {
      this.elFcFrontZhuyinHint.innerHTML = '';
      this.elFcFrontZhuyinHint.style.display = 'none';
    }
    if (this.elFcCard) {
      this.elFcCard.classList.add('no-transition');
      this.elFcCard.classList.remove('is-flipped');
      if (this.elFcWordDisplay) {
        this.elFcWordDisplay.innerHTML = '';
      }
      // 強制重排以確保無動畫立即回到正面
      void this.elFcCard.offsetWidth;
      this.elFcCard.classList.remove('no-transition');
    } else if (this.elFcWordDisplay) {
      this.elFcWordDisplay.innerHTML = '';
    }
  }

  startFlashcardReview() {
    const bankId = this.selectStartBank ? this.selectStartBank.value : null;
    if (bankId) bankManager.setActiveBank(bankId);
    const bank = bankManager.getActiveBank();

    if (!bank || !bank.words || bank.words.length === 0) {
      alert('選擇的題庫沒有生字，請先至「題庫管理」新增生字詞語！');
      this.showBanksScreen();
      return;
    }

    this.flashcardState = {
      bankName: bank.name,
      allWords: [...bank.words],
      cards: this.shuffleWords(bank.words),
      currentIndex: 0,
      isFlipped: false,
      showFrontZhuyin: false,
      unfamiliarSet: new Set(),
      reviewedSet: new Set(),
      isCompleted: false
    };

    this.switchView('flashcard');
    this.resetFlashcardToFrontInstant();
    this.renderFlashcard(true);
  }

  reshuffleAllFlashcards() {
    if (!this.flashcardState.allWords || this.flashcardState.allWords.length === 0) return;
    this.flashcardState.cards = this.shuffleWords(this.flashcardState.allWords);
    this.flashcardState.currentIndex = 0;
    this.flashcardState.isFlipped = false;
    this.flashcardState.showFrontZhuyin = false;
    this.flashcardState.isCompleted = false;
    this.resetFlashcardToFrontInstant();
    this.renderFlashcard(true);
  }

  toggleFlashcardFlip() {
    sound.playTap();
    this.flashcardState.isFlipped = !this.flashcardState.isFlipped;
    if (this.flashcardState.isFlipped && this.elFcWordDisplay) {
      const word = this.flashcardState.cards[this.flashcardState.currentIndex] || '';
      this.elFcWordDisplay.innerHTML = zhuyinHelper.renderWordWithZhuyinHTML(word, 'zy-size-xl');
    }
    if (this.elFcCard) {
      this.elFcCard.classList.toggle('is-flipped', this.flashcardState.isFlipped);
    }
  }

  advanceFlashcard() {
    const total = this.flashcardState.cards.length;
    if (total === 0) return;
    const currentWord = this.flashcardState.cards[this.flashcardState.currentIndex];
    if (currentWord) {
      this.flashcardState.reviewedSet.add(currentWord);
    }

    if (this.flashcardState.currentIndex < total - 1) {
      this.flashcardState.currentIndex += 1;
      this.flashcardState.isFlipped = false;
      this.flashcardState.isCompleted = false;
      this.resetFlashcardToFrontInstant();
      this.renderFlashcard(true);
    } else {
      this.flashcardState.isCompleted = true;
      sound.playSuccess();
      this.renderFlashcard(false);
    }
  }

  playFlashcardVoice() {
    const rawWord = this.flashcardState.cards[this.flashcardState.currentIndex];
    if (!rawWord) return;
    const spokenWord = zhuyinHelper.parseWordEntry(rawWord).word || rawWord;

    this.btnFcPlayFront?.classList.add('speaking');
    this.btnFcPlayBack?.classList.add('speaking');
    speech.speak(
      spokenWord,
      () => {
        this.btnFcPlayFront?.classList.add('speaking');
        this.btnFcPlayBack?.classList.add('speaking');
      },
      () => {
        this.btnFcPlayFront?.classList.remove('speaking');
        this.btnFcPlayBack?.classList.remove('speaking');
      }
    );
  }

  renderFlashcard(autoSpeak = false) {
    const state = this.flashcardState;
    const total = state.cards.length;
    if (total === 0) return;

    const rawWord = state.cards[state.currentIndex];
    const parsedWord = zhuyinHelper.parseWordEntry(rawWord);
    const charLen = Array.from(parsedWord.word || rawWord).length;
    const unfamiliarCount = state.unfamiliarSet.size;
    const isUnfamiliar = state.unfamiliarSet.has(rawWord);

    if (this.elFcCard) {
      this.elFcCard.classList.toggle('is-flipped', state.isFlipped);
    }
    if (this.elFcProgress) {
      this.elFcProgress.textContent = `第 ${state.currentIndex + 1} 張 / 共 ${total} 張`;
    }
    if (this.elFcBankBadge) {
      this.elFcBankBadge.textContent = state.bankName;
    }
    if (this.elFcUnfamiliarBadge) {
      this.elFcUnfamiliarBadge.textContent = `📌 還不熟: ${unfamiliarCount}`;
    }
    if (this.elFcFrontIndex) {
      this.elFcFrontIndex.textContent = `#${state.currentIndex + 1}`;
    }
    if (this.elFcFrontCharCount) {
      this.elFcFrontCharCount.textContent = `共 ${charLen} 個字 · 先聽發音回想國字與注音`;
    }
    if (this.elFcFrontZhuyinHint) {
      if (state.showFrontZhuyin) {
        this.elFcFrontZhuyinHint.innerHTML = zhuyinHelper.renderZhuyinOnlyHTML(rawWord, 'zy-size-md');
        this.elFcFrontZhuyinHint.style.display = 'inline-flex';
      } else {
        this.elFcFrontZhuyinHint.innerHTML = '';
        this.elFcFrontZhuyinHint.style.display = 'none';
      }
    }
    if (this.btnFcHintZhuyin) {
      this.btnFcHintZhuyin.classList.toggle('active', !!state.showFrontZhuyin);
      this.btnFcHintZhuyin.innerHTML = state.showFrontZhuyin
        ? '<span>🙈 隱藏注音提示</span>'
        : '<span>💡 顯示注音提示</span>';
    }
    if (this.elFcWordDisplay) {
      this.elFcWordDisplay.innerHTML = state.isFlipped
        ? zhuyinHelper.renderWordWithZhuyinHTML(rawWord, 'zy-size-xl')
        : '';
    }
    if (this.btnFcMarkUnfamiliar) {
      this.btnFcMarkUnfamiliar.classList.toggle('active', isUnfamiliar);
      this.btnFcMarkUnfamiliar.innerHTML = isUnfamiliar
        ? '<span>📌 已標記「還不熟」（點擊取消）</span>'
        : '<span>📌 還不熟，稍後再複習</span>';
    }
    if (this.btnFcPrev) {
      this.btnFcPrev.disabled = (state.currentIndex === 0);
    }
    if (this.btnFcNext) {
      this.btnFcNext.innerHTML = (state.currentIndex === total - 1)
        ? '<span>完成複習 ✔</span>'
        : '<span>下一張 ➔</span>';
    }
    if (this.btnFcReviewUnfamiliar) {
      if (unfamiliarCount > 0) {
        this.btnFcReviewUnfamiliar.style.display = 'inline-flex';
        this.btnFcReviewUnfamiliar.innerHTML = `<span>🔁 只複習「還不熟」字詞 (${unfamiliarCount})</span>`;
      } else {
        this.btnFcReviewUnfamiliar.style.display = 'none';
      }
    }
    if (this.elFcCompleteBanner) {
      this.elFcCompleteBanner.style.display = state.isCompleted ? 'block' : 'none';
      if (state.isCompleted && this.elFcCompleteSummary) {
        this.elFcCompleteSummary.textContent = unfamiliarCount > 0
          ? `本輪共複習 ${total} 個字詞，其中 ${unfamiliarCount} 個標記為「還不熟」，建議再複習一次後開始測驗！`
          : `太棒了！本輪全部 ${total} 個字詞都複習完畢，準備好就可以直接開始聽寫測驗囉！`;
      }
    }

    if (autoSpeak) {
      this.playFlashcardVoice();
    }
  }
}

// 實例化啟動
window.addEventListener('DOMContentLoaded', () => {
  window.examApp = new ExamAppController();
});

