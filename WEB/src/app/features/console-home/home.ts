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
import { contacts, mediaApps, projectApps, projects, resumePdfUrl } from '../../core/constants/content';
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
  readonly gmailUrl = contacts.find(c => c.label === 'Gmail')?.url ?? 'mailto:gabrieldomiciano.pro@gmail.com';
  readonly linkedinUrl = contacts.find(c => c.label === 'LinkedIn')?.url ?? 'https://www.linkedin.com/in/gabriel-costa-domiciano-a18a2a325';
  readonly resumeUrl = resumePdfUrl;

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
  private lastWheelAt = 0;
  private pendingBackground: BackgroundLayer | null = null;
  private readonly tilePositions = new Map<HTMLElement, number>();
  private readonly tileAnimations = new Map<HTMLElement, Animation>();
  private readonly preloadedImages = new Map<string, HTMLImageElement>();
  private readonly selectionDuration = 420;
  private readonly backgroundDuration = 520;

  constructor() {
    this.store.focusArea.set('content');

    const pendingPanel = this.store.requestedPanel();
    if (pendingPanel) {
      this.store.requestedPanel.set(null);
      queueMicrotask(() => this.showPanel(pendingPanel));
    }

    const tick = () =>
      this.clock.set(
        new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );
    tick();
    const timer = setInterval(tick, 30000);

    // Pré-decodifica em segundo plano os fundos dos projetos para evitar travamento ao alternar entre eles
    for (const app of projectApps) {
      const bgUrl = app.backgroundImage?.trim();
      if (bgUrl && !this.preloadedImages.has(bgUrl)) {
        const img = new Image();
        img.decoding = 'async';
        img.src = bgUrl;
        void img.decode().catch(() => undefined);
        this.preloadedImages.set(bgUrl, img);
      }
    }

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

      const cached = this.preloadedImages.get(url);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        this.transitionBackground({ url, position });
        return;
      }

      const loader = cached ?? new Image();
      loader.decoding = 'async';
      this.preloadedImages.set(url, loader);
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
      if (!loader.src) loader.src = url;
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

  openHubDrawer() {
    if (this.store.focusArea() === 'overview') return;
    this.setFocusArea('overview');
    setTimeout(() =>
      document.querySelector<HTMLElement>('.ps4-hub-card .hub-action-btn')?.focus({ preventScroll: true })
    );
  }

  closeHubDrawer(event?: Event) {
    event?.stopPropagation();
    if (this.store.focusArea() !== 'overview') return;
    this.sound.playBack();
    this.store.focusArea.set('content');
    const homeEl = document.querySelector<HTMLElement>('.console-home');
    if (homeEl) homeEl.scrollTop = 0;
    this.focusSelected();
  }

  @HostListener('window:wheel', ['$event'])
  onWheel(event: WheelEvent) {
    if (this.panel()) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || Math.abs(event.deltaY) < 4) return;
    const now = performance.now();
    if (now - this.lastWheelAt < 260) return;
    if (event.deltaY > 0 && this.store.focusArea() !== 'overview') {
      this.lastWheelAt = now;
      this.openHubDrawer();
    } else if (event.deltaY < 0 && this.store.focusArea() === 'overview') {
      this.lastWheelAt = now;
      this.closeHubDrawer();
    }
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
        [{ transform: `translate3d(${delta}px, 0, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
        { duration: this.selectionDuration, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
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

  toggleMediaTab() {
    this.sound.playMove();
    this.store.setTab(this.store.tab() === 'media' ? 'games' : 'media');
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
      } else if (this.store.focusArea() === 'overview') {
        const hubBtns = Array.from(
          document.querySelectorAll<HTMLElement>('.ps4-hub-card .hub-action-btn')
        );
        if (!hubBtns.length) return;
        const active = document.activeElement as HTMLElement | null;
        const idx = Math.max(0, hubBtns.indexOf(active!));
        const nextIdx = (idx + 2) % hubBtns.length;
        hubBtns[nextIdx]?.focus();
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
        const hubBtns = Array.from(
          document.querySelectorAll<HTMLElement>('.ps4-hub-card .hub-action-btn')
        );
        const active = document.activeElement as HTMLElement | null;
        const idx = hubBtns.indexOf(active!);
        if (idx === 1 || idx === 3) {
          hubBtns[idx - 1]?.focus();
          this.sound.playMove();
        } else {
          this.setFocusArea('content');
          this.focusSelected();
        }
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
        document.querySelector<HTMLElement>('.ps4-hub-card .hub-action-btn')?.focus({ preventScroll: true });
      } else if (this.store.focusArea() === 'overview') {
        const hubBtns = Array.from(
          document.querySelectorAll<HTMLElement>('.ps4-hub-card .hub-action-btn')
        );
        const active = document.activeElement as HTMLElement | null;
        const idx = hubBtns.indexOf(active!);
        if (idx === 0 || idx === 2) {
          hubBtns[idx + 1]?.focus();
          this.sound.playMove();
        }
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
