import { Component, HostListener, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ConsoleStore } from '../../core/state/console.store';
import { SoundService } from '../../core/services/sound.service';
import { Icon } from '../../shared/icon';

interface WelcomeUser {
  id: string;
  name: string;
  isNew?: boolean;
  avatar?: string;
}

@Component({
  standalone: true,
  imports: [Icon],
  template: `
    <main class="welcome" [class.entering]="store.entering()">
      <div class="ps4-welcome-flow" aria-hidden="true">
        <div class="wave wave-one"></div>
        <div class="wave wave-two"></div>
      </div>

      <header class="welcome-header">
        <a class="identity" href="/" aria-label="Dev Console, início">
          <span class="identity-mark">PS<span>4</span></span>
        </a>
      </header>

      <section class="welcome-stage">
        <div class="welcome-copy">
          <h1>Bem-vindo de volta</h1>
          <p class="welcome-device">
            <ui-icon name="controller" />
            <span>{{ store.controller() ? 'Controle sem fio conectado.' : 'Teclado, mouse ou controle conectado.' }}</span>
          </p>
          <p class="welcome-question">Quem está usando esse controle?</p>
        </div>

        <div class="user-cards-row" role="listbox" aria-label="Selecionar usuário">
          @for (user of users; track user.id; let i = $index) {
            <button
              class="ps4-user-card"
              [class.selected]="selectedIndex() === i"
              [class.new-user]="user.isNew"
              [attr.aria-label]="user.isNew ? 'Novo usuário' : 'Entrar como ' + user.name"
              [attr.aria-selected]="selectedIndex() === i"
              (mouseenter)="selectUser(i)"
              (focus)="selectUser(i)"
              (click)="chooseUser(i)"
            >
              <span class="user-card-media">
                @if (user.isNew) {
                  <span class="new-user-plus" aria-hidden="true">+</span>
                } @else {
                  <img [src]="user.avatar" [alt]="'Avatar de ' + user.name" width="144" height="144">
                }
              </span>
              <span class="user-card-name">{{ user.name }}</span>
            </button>
          }
        </div>
      </section>

      <footer class="console-footer">
        <span class="welcome-prompts">
          <strong>Enter</strong> Confirmar
          <span class="footer-divider"></span>
          <strong>Setas</strong> Selecionar
        </span>
        <span>
          <ui-icon name="controller" />
          {{ store.controller() ? 'Controle conectado' : 'Teclado · Mouse · Controle' }}
        </span>
      </footer>
    </main>
  `,
})
export class Welcome {
  readonly store = inject(ConsoleStore);
  private readonly router = inject(Router);
  private readonly sound = inject(SoundService);

  readonly users: WelcomeUser[] = [
    { id: 'new', name: 'Novo usuário', isNew: true },
    { id: 'visitor', name: 'Visitante', avatar: '/images/profile/visitor.svg' },
  ];

  readonly selectedIndex = signal(1);

  selectUser(index: number) {
    if (this.selectedIndex() === index) return;
    this.selectedIndex.set(index);
    this.sound.playMove();
  }

  chooseUser(index: number) {
    this.selectedIndex.set(index);
    const chosen = this.users[index];
    this.store.visitor.set(chosen.isNew ? 'Visitante' : chosen.name);
    void this.enter();
  }

  @HostListener('document:keydown', ['$event'])
  key(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.selectUser((this.selectedIndex() + 1) % this.users.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.selectUser((this.selectedIndex() - 1 + this.users.length) % this.users.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      this.chooseUser(this.selectedIndex());
    }
  }

  async enter() {
    if (this.store.entering()) return;
    this.sound.playConfirm();
    this.store.entering.set(true);
    if (!this.store.reducedMotion()) {
      await new Promise(resolve => setTimeout(resolve, 420));
    }
    await this.router.navigateByUrl('/home');
    this.store.entering.set(false);
  }
}
