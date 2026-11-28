import { DestroyRef, Injectable, NgZone, inject } from '@angular/core';
import { ConsoleStore } from '../state/console.store';

/** Poll only connected controllers; leave the idle UI without an animation loop. */
@Injectable({providedIn:'root'})
export class GamepadService {
  private readonly store = inject(ConsoleStore);
  private readonly zone = inject(NgZone);
  private frame = 0;
  private lastPoll = 0;
  private lastAction = 0;
  private heldKey = '';

  constructor() {
    this.zone.runOutsideAngular(() => {
      window.addEventListener('gamepadconnected', this.scan);
      window.addEventListener('gamepaddisconnected', this.scan);
      document.addEventListener('visibilitychange', this.scan);
      this.scan();
    });
    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.frame);
      window.removeEventListener('gamepadconnected', this.scan);
      window.removeEventListener('gamepaddisconnected', this.scan);
      document.removeEventListener('visibilitychange', this.scan);
    });
  }

  private readonly scan = () => {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.heldKey = '';
    const connected = !!this.getPad();
    if (this.store.controller() !== connected) this.zone.run(() => this.store.controller.set(connected));
    if (connected && !document.hidden) this.zone.runOutsideAngular(() => this.frame = requestAnimationFrame(this.poll));
  };

  private getPad() {
    return Array.from(navigator.getGamepads?.() ?? []).find(pad => pad?.connected && pad.mapping === 'standard');
  }

  private readonly poll = (now:number) => {
    if (now - this.lastPoll < 32) { this.frame = requestAnimationFrame(this.poll); return; }
    this.lastPoll = now;
    const pad = this.getPad();
    if (!pad) { this.scan(); return; }
    let key = '';
    if (pad.buttons[0]?.pressed) key = 'Enter';
    else if (pad.buttons[1]?.pressed) key = 'Escape';
    else if (pad.buttons[15]?.pressed || pad.axes[0] > .55) key = 'ArrowRight';
    else if (pad.buttons[14]?.pressed || pad.axes[0] < -.55) key = 'ArrowLeft';
    else if (pad.buttons[12]?.pressed || pad.axes[1] < -.55) key = 'ArrowUp';
    else if (pad.buttons[13]?.pressed || pad.axes[1] > .55) key = 'ArrowDown';
    if (key && (key !== this.heldKey || (key.startsWith('Arrow') && now - this.lastAction > 240))) {
      this.zone.run(() => {
        const active = document.activeElement as HTMLElement | null;
        if (key === 'Enter' && active?.matches('button,a') && !active.closest('.app-strip')) active.click();
        else (active ?? document.body).dispatchEvent(new KeyboardEvent('keydown', {key, bubbles:true}));
      });
      this.lastAction = now;
    }
    this.heldKey = key;
    this.frame = requestAnimationFrame(this.poll);
  };
}
