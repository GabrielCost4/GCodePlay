import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConsoleStore } from '../../core/state/console.store';
import { mediaApps, projectApps, projects } from '../../core/constants/content';
import { SoundService } from '../../core/services/sound.service';
import { Icon } from '../../shared/icon';

interface BackgroundLayer {
  url: string;
  position: string;
}

@Component({
  standalone: true,
  imports: [RouterLink, Icon],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  readonly store = inject(ConsoleStore);
  private readonly router = inject(Router);
  private readonly sound = inject(SoundService);

  readonly panel = signal<'search' | 'settings' | null>(null);
  readonly query = signal('');
  readonly clock = signal('');
  readonly ringX = signal(0);
  readonly overviewTab = signal<'overview' | 'tech'>('overview');
  readonly activeFuncLabel = signal('');
  readonly allApps = [...projectApps, ...mediaApps];

  readonly selectedProject = computed(() =>
    projects.find(p => p.id === this.store.selected().id) ?? null
  );

  readonly backgrounds = signal<BackgroundLayer[]>(
    this.store.selected().backgroundImage
      ? [{
          url: this.store.selected().backgroundImage!,
          position: this.store.selected().backgroundPosition || 'center',
        }]
      : []
  );
  readonly backgroundTarget = signal<string>(this.store.selected().backgroundImage || '');

  readonly strip = viewChild<ElementRef<HTMLElement>>('strip');
  readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  private panelTrigger: HTMLElement | null = null;
  private fadeTimer: ReturnType<typeof setTimeout> | undefined;
  private focusTimer: ReturnType<typeof setTimeout> | undefined;
  private scrollFrame = 0;
  private generation = 0;
  private pendingBackground: BackgroundLayer | null = null;
  private readonly tilePositions = new Map<HTMLElement, number>();
  private readonly tileAnimations = new Map<HTMLElement, Animation>();
  private readonly selectionDuration = 340;
  private readonly backgroundDuration = 420;

  constructor() {
    this.store.focusArea.set('content');

    const tick = () =>
      this.clock.set(
        new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );
    tick();
    const timer = setInterval(tick, 30000);

    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      clearTimeout(this.fadeTimer);
      clearTimeout(this.focusTimer);
      cancelAnimationFrame(this.scrollFrame);
      this.generation++;
      this.tileAnimations.forEach(animation => animation.cancel());
    });

    effect(() => {
      const id = this.store.selected().id;
      const strip = this.strip();
      cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = requestAnimationFrame(() => {
        const card = strip?.nativeElement.querySelector<HTMLElement>(`[data-id="${id}"]`);
        if (!card || !strip) return;
        const slot = card.closest<HTMLElement>('.tile-slot') ?? card;
        const rail = strip.nativeElement;
        this.ringX.set(slot.offsetLeft);
        this.animateTilePositions(rail);
        const box = slot.getBoundingClientRect();
        const bounds = rail.getBoundingClientRect();
        if (box.left < bounds.left + 48 || box.right > bounds.right - 96) {
          rail.scrollBy({
            left:
              box.left < bounds.left + 48
                ? box.left - bounds.left - 72
                : box.right - bounds.right + 120,
            behavior: this.store.reducedMotion() ? 'instant' : 'smooth',
          });
        }
      });
    });

    effect(() => {
      const app = this.store.selected();
      const url = app.backgroundImage?.trim() || '';
      const position = app.backgroundPosition || 'center';
      const generation = ++this.generation;

      if (untracked(() => this.backgroundTarget()) === url) {
        this.pendingBackground = null;
        return;
      }

      if (!url) {
        this.transitionBackground(null);
        return;
      }

      const loader = new Image();
      loader.onload = () =>
        void loader
          .decode()
          .catch(() => undefined)
          .then(() => {
            if (generation === this.generation) {
              this.transitionBackground({ url, position });
            }
          });
      loader.onerror = () => {
        if (generation === this.generation) {
          this.transitionBackground(null);
        }
      };
      loader.src = url;
    });

    effect(() => this.searchInput()?.nativeElement.focus());

    effect(() => {
      if (this.store.reducedMotion()) {
        this.tileAnimations.forEach(animation => animation.cancel());
        this.tileAnimations.clear();
        const app = this.store.selected();
        untracked(() =>
          this.transitionBackground(
            app.backgroundImage
              ? { url: app.backgroundImage, position: app.backgroundPosition || 'center' }
              : null
          )
        );
      }
    });
  }

  select(id: string) {
    this.store.focusArea.set('content');
    if (this.store.selected().id === id) return;
    this.captureTilePositions();
    this.store.selectedId.set(id);
    this.overviewTab.set('overview');
    this.sound.playMove();
  }

  setFocusArea(area: 'function' | 'content' | 'overview') {
    if (this.store.focusArea() === area) return;
    this.store.focusArea.set(area);
    this.sound.playMove();
  }

  toggleOverview() {
    const next = this.store.focusArea() === 'overview' ? 'content' : 'overview';
    this.setFocusArea(next);
  }

  private captureTilePositions() {
    const rail = this.strip()?.nativeElement;
    if (!rail) return;
    this.tilePositions.clear();
    if (!this.store.reducedMotion()) {
      rail.querySelectorAll<HTMLElement>('.app-tile').forEach(tile => {
        this.tilePositions.set(tile, tile.getBoundingClientRect().left + rail.scrollLeft);
      });
    }
    this.tileAnimations.forEach(animation => animation.cancel());
    this.tileAnimations.clear();
  }

  private animateTilePositions(rail: HTMLElement) {
    if (this.store.reducedMotion()) {
      this.tilePositions.clear();
      return;
    }
    const movements = Array.from(this.tilePositions, ([tile, previous]) => ({
      tile,
      delta: previous - tile.getBoundingClientRect().left - rail.scrollLeft,
    }));
    this.tilePositions.clear();
    for (const { tile, delta } of movements) {
      if (!tile.isConnected || Math.abs(delta) < 0.5) continue;
      const animation = tile.animate(
        [{ transform: `translateX(${delta}px)` }, { transform: 'translateX(0)' }],
        { duration: this.selectionDuration, easing: 'cubic-bezier(.22, 1, .36, 1)' }
      );
      this.tileAnimations.set(tile, animation);
      void animation.finished
        .then(() => {
          if (this.tileAnimations.get(tile) === animation) this.tileAnimations.delete(tile);
        })
        .catch(() => undefined);
    }
  }

  /** Crossfade between project backgrounds or fade back cleanly to PS4 Flow blue. */
  private transitionBackground(layer: BackgroundLayer | null) {
    const expectedUrl = this.store.selected().backgroundImage?.trim() || '';
    const nextUrl = layer?.url || '';
    if (nextUrl !== expectedUrl) return;

    const layers = this.backgrounds();
    if (this.store.reducedMotion()) {
      clearTimeout(this.fadeTimer);
      this.pendingBackground = null;
      this.backgroundTarget.set(nextUrl);
      this.backgrounds.set(layer ? [layer] : []);
      return;
    }

    if (!layer) {
      clearTimeout(this.fadeTimer);
      this.pendingBackground = null;
      this.backgroundTarget.set('');
      this.fadeTimer = setTimeout(() => {
        if (this.backgroundTarget() === '') this.backgrounds.set([]);
      }, this.backgroundDuration + 30);
      return;
    }

    if (layers.length === 2 && !layers.some(l => l.url === layer.url)) {
      this.pendingBackground = layer;
      return;
    }

    clearTimeout(this.fadeTimer);
    this.pendingBackground = null;
    if (!layers.some(l => l.url === layer.url)) {
      this.backgrounds.set(layers.length ? [layers[0], layer] : [layer]);
    }
    this.backgroundTarget.set(layer.url);
    this.fadeTimer = setTimeout(() => {
      this.backgrounds.set([layer]);
      const pending = this.pendingBackground;
      this.pendingBackground = null;
      if (pending && pending.url !== layer.url) {
        this.fadeTimer = setTimeout(() => this.transitionBackground(pending), 20);
      }
    }, this.backgroundDuration + 30);
  }

  open() {
    this.sound.playConfirm();
    void this.router.navigateByUrl(this.store.selected().route);
  }

  navigateTo(route: string) {
    this.sound.playConfirm();
    void this.router.navigateByUrl(route);
  }

  imageFallback(event: Event) {
    const image = event.target as HTMLImageElement;
    if (!image.src.endsWith('/fallback.svg')) image.src = '/images/projects/fallback.svg';
  }

  showPanel(panel: 'search' | 'settings') {
    this.sound.playConfirm();
    this.panelTrigger = document.activeElement as HTMLElement;
    this.panel.set(panel);
    this.focusTimer = setTimeout(() =>
      document
        .querySelector<HTMLElement>(panel === 'search' ? '.system-panel input' : '.panel-close')
        ?.focus()
    );
  }

  closePanel() {
    this.sound.playBack();
    this.panel.set(null);
    this.store.focusArea.set('content');
    this.panelTrigger?.focus();
  }

  @HostListener('document:keydown', ['$event'])
  key(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (this.panel()) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closePanel();
      }
      if (event.key === 'Tab') {
        const items = Array.from(
          document.querySelectorAll<HTMLElement>(
            '.system-panel button,.system-panel input,.system-panel a'
          )
        );
        if (event.shiftKey && target === items[0]) {
          event.preventDefault();
          items.at(-1)?.focus();
        } else if (!event.shiftKey && target === items.at(-1)) {
          event.preventDefault();
          items[0]?.focus();
        }
      }
      return;
    }

    if (target?.matches('input,textarea,select,[contenteditable="true"]')) return;

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      if (this.store.focusArea() === 'function') {
        const funcBtns = Array.from(
          document.querySelectorAll<HTMLElement>('.ps4-function-items button, .ps4-function-items a')
        );
        const idx = funcBtns.indexOf(target);
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const next = funcBtns[(idx + delta + funcBtns.length) % funcBtns.length];
        next?.focus();
        this.sound.playMove();
      } else {
        this.store.focusArea.set('content');
        this.captureTilePositions();
        this.store.move(event.key === 'ArrowRight' ? 1 : -1);
        this.overviewTab.set('overview');
        this.sound.playMove();
        this.focusSelected();
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (this.store.focusArea() === 'overview') {
        this.setFocusArea('content');
        this.focusSelected();
      } else if (this.store.focusArea() === 'content') {
        this.setFocusArea('function');
        document
          .querySelector<HTMLElement>('.ps4-function-items button, .ps4-function-items a')
          ?.focus();
      }
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (this.store.focusArea() === 'function') {
        this.setFocusArea('content');
        this.focusSelected();
      } else if (this.store.focusArea() === 'content') {
        this.setFocusArea('overview');
        setTimeout(() =>
          document.querySelector<HTMLElement>('.ps4-overview .overview-primary-btn')?.focus()
        );
      }
    } else if (
      event.key === 'Enter' &&
      (target === document.body || target?.closest('.app-strip'))
    ) {
      event.preventDefault();
      this.open();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (this.store.focusArea() !== 'content') {
        this.sound.playBack();
        this.store.focusArea.set('content');
        this.focusSelected();
      } else {
        this.sound.playBack();
        void this.router.navigateByUrl('/');
      }
    }
  }

  private focusSelected() {
    this.strip()
      ?.nativeElement.querySelector<HTMLButtonElement>(`[data-id="${this.store.selected().id}"]`)
      ?.focus({ preventScroll: true });
  }
}
