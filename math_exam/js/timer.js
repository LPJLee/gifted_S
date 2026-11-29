/**
 * 數學測驗計時器模組 (支援「不限時累積計時」、「全卷總時長倒數」與「單題獨立倒數」)
 */
import { sound } from './sound.js';

export class QuizTimer {
  constructor(durationSeconds = 0, isCountdown = false) {
    this.duration = durationSeconds;
    this.isCountdown = isCountdown;
    this.allowOvertime = false;
    this.remaining = durationSeconds;
    this.elapsed = 0;
    this.overtime = 0;
    this.isOvertime = false;
    this.timeoutTriggered = false;
    this.startTimestamp = null;
    this.intervalId = null;
    this.isRunning = false;

    this.onTick = null;
    this.onTimeout = null;
    this.warned = new Set();
  }

  setMode(durationSeconds, isCountdown = false, allowOvertime = false) {
    this.duration = Math.max(0, parseInt(durationSeconds, 10) || 0);
    this.isCountdown = !!isCountdown && this.duration > 0;
    this.allowOvertime = !!allowOvertime && this.isCountdown;
    this.reset();
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.startTimestamp = Date.now() - (this.elapsed * 1000);

    this.emitTick();

    this.intervalId = setInterval(() => {
      if (!this.isRunning) return;

      const diffSec = Math.floor((Date.now() - this.startTimestamp) / 1000);
      this.elapsed = diffSec;

      if (this.isCountdown) {
        if (diffSec < this.duration) {
          this.remaining = this.duration - diffSec;
          this.overtime = 0;
          this.isOvertime = false;

          if (this.remaining <= 5 && this.remaining > 0 && !this.warned.has(this.remaining)) {
            this.warned.add(this.remaining);
            sound.playTick();
          }

          this.emitTick();
        } else {
          this.remaining = 0;
          if (this.allowOvertime) {
            this.overtime = Math.max(0, diffSec - this.duration);
            this.isOvertime = this.overtime > 0;

            if (!this.timeoutTriggered) {
              this.timeoutTriggered = true;
              sound.playWrong();
              this.emitTick();
              if (this.onTimeout) this.onTimeout();
            } else {
              this.emitTick();
            }
          } else {
            this.overtime = 0;
            this.isOvertime = false;
            this.emitTick();
            this.stop();
            sound.playWrong();
            if (this.onTimeout) {
              this.onTimeout();
            }
          }
        }
      } else {
        this.overtime = 0;
        this.isOvertime = false;
        this.emitTick();
      }
    }, 250);
  }

  emitTick() {
    if (!this.onTick) return;
    const displayVal = this.isCountdown ? this.remaining : this.elapsed;
    this.onTick(displayVal, this.duration, {
      isCountdown: this.isCountdown,
      duration: this.duration,
      remaining: this.remaining,
      elapsed: this.elapsed,
      isOvertime: this.isOvertime,
      overtime: this.overtime,
      timeoutTriggered: this.timeoutTriggered
    });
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
    this.overtime = 0;
    this.isOvertime = false;
    this.timeoutTriggered = false;
    this.startTimestamp = null;
    this.warned.clear();
  }

  getElapsedSeconds() {
    return this.elapsed;
  }

  getRemainingSeconds() {
    return this.remaining;
  }

  formatTime(seconds) {
    const s = Math.max(0, Math.floor(seconds || 0));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}
