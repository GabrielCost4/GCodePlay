import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConsoleStore } from './core/state/console.store';
import { NavigationService } from './core/services/navigation.service';
import { GamepadService } from './core/services/gamepad.service';

@Component({selector:'app-root', imports:[RouterOutlet], changeDetection:ChangeDetectionStrategy.OnPush, template:'<router-outlet />'})
export class App {
  private readonly navigation = inject(NavigationService);
  private readonly gamepad = inject(GamepadService);
  constructor() {
    const store = inject(ConsoleStore);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => store.reducedMotion.set(motion.matches);
    motion.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => motion.removeEventListener('change', update));
  }
}
