import { Injectable, computed, signal } from '@angular/core';
import { mediaApps, projectApps } from '../constants/content';
import { ConsoleTab, FocusArea, Ps4Theme } from '../models/content';

@Injectable({ providedIn: 'root' })
export class ConsoleStore {
  readonly tab = signal<ConsoleTab>('games');
  readonly selectedId = signal(projectApps[0]?.id ?? 'about');
  readonly apps = computed(() =>
    this.tab() === 'games' ? [...projectApps, ...mediaApps] : mediaApps
  );
  readonly selected = computed(
    () => this.apps().find(a => a.id === this.selectedId()) ?? this.apps()[0]
  );
  readonly focusArea = signal<FocusArea>('content');
  readonly ps4Theme = signal<Ps4Theme>('flow-blue');
  readonly soundEnabled = signal(true);
  readonly controller = signal(false);
  readonly reducedMotion = signal(
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  readonly entering = signal(false);
  readonly visitor = signal('Visitante');
  readonly unlockedProjects = signal<string[]>([]);
  readonly requestedPanel = signal<'search' | 'settings' | null>(null);

  isProjectUnlocked(id: string): boolean {
    return this.unlockedProjects().includes(id);
  }

  markProjectUnlocked(id: string) {
    this.unlockedProjects.update(list => (list.includes(id) ? list : [...list, id]));
  }

  setTab(tab: ConsoleTab) {
    this.tab.set(tab);
    this.selectedId.set(this.apps()[0].id);
  }

  move(delta: number) {
    const apps = this.apps();
    const index = apps.findIndex(a => a.id === this.selected().id);
    this.selectedId.set(apps[(index + delta + apps.length) % apps.length].id);
  }

  toggleTheme() {
    this.ps4Theme.update(t => (t === 'flow-blue' ? 'midnight' : 'flow-blue'));
  }

  toggleSound() {
    this.soundEnabled.update(v => !v);
  }
}
