import { Component, DestroyRef, HostListener, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import {
  contacts,
  education,
  experience,
  mediaApps,
  profile,
  projects,
  safeUrl,
  technologies,
} from '../../core/constants/content';
import { Icon } from '../../shared/icon';
import { NavigationService } from '../../core/services/navigation.service';
import { SoundService } from '../../core/services/sound.service';
import { ConsoleStore } from '../../core/state/console.store';

@Component({
  standalone: true,
  imports: [RouterLink, Icon],
  styleUrl: './project-access.scss',
  template: `
    <main
      class="content-screen"
      [class.project-access]="!!project"
      [style.--detail-image]="project?.backgroundImage ? 'url(' + project!.backgroundImage + ')' : 'none'"
      [style.--detail-position]="project?.backgroundPosition || 'center calc(top - 10px)'"
    >
      @if (project) {
        <!-- Notificação de Troféu PS4 (canto superior esquerdo) -->
        @if (trophyVisible()) {
          <aside class="ps4-trophy-toast" role="status" aria-live="polite" (click)="trophyVisible.set(false)">
            <div class="trophy-icon-badge" aria-hidden="true">
              <ui-icon name="trophy" />
            </div>
            <div class="trophy-copy">
              <span class="trophy-kicker">Nova conquista</span>
              <strong>{{ project.trophyTitle || 'Projeto desbloqueado: ' + project.title }}</strong>
            </div>
          </aside>
        }

        <!-- Tela de Projeto estilo PS4 Store / Detalhes -->
        <section class="ps4-project-hero">
          <div
            class="hero-backdrop-art"
            aria-hidden="true"
            [style.backgroundPosition]="'center center, ' + (project.backgroundPosition || 'center 35px')"
          ></div>

          @if (mediaOpen() && project.videoUrl) {
            <div
              class="ps4-media-backdrop"
              (click)="closeMedia()"
              role="dialog"
              aria-modal="true"
              aria-label="Vídeo de demonstração"
            >
              <div
                class="ps4-media-dialog"
                (click)="$event.stopPropagation()"
              >
                <header class="media-dialog-header">
                  <div class="media-header-left">
                    <div class="media-icon-badge" aria-hidden="true">
                      <ui-icon name="clapperboard" />
                    </div>
                    <div class="media-dialog-title">
                      <div class="media-kicker-row">
                      </div>
                      <h3>{{ project.title }} · Demonstração em vídeo</h3>
                    </div>
                  </div>

                  <div class="media-header-actions">
                    <button
                      class="media-action-btn close-btn"
                      type="button"
                      (click)="closeMedia()"
                      title="Fechar vídeo (Esc)"
                      aria-label="Fechar vídeo"
                    >
                      <ui-icon name="close" />
                    </button>
                  </div>
                </header>
                <div class="media-video-box">
                  <video
                    [src]="project.videoUrl"
                    controls
                    autoplay
                    playsinline
                    class="ps4-video-element"
                  ></video>
                </div>
                <footer class="media-dialog-footer">
                  <div class="media-footer-controls">
                    <span>Atalho: Pressione <strong>Esc</strong> para sair da mídia</span>
                  </div>
                </footer>
              </div>
            </div>
          }

          <header class="project-top-bar">
            <button class="back-button" (click)="back()">
              <ui-icon name="back" /> Voltar à Home
            </button>
            <button class="media-top-cue" type="button" (click)="openMedia()" aria-label="Abrir demonstração em vídeo">
              <span class="cue-chevron" aria-hidden="true">▶</span>
              <span>Mídia</span>
            </button>
          </header>

          <div class="project-hero-bottom">
            <div class="hero-main-block">
              <h2 class="hero-title">{{ project.title }}</h2>

              <div class="hero-meta-strip">
                <span class="hero-pill-secondary">PROJETO</span>
                <div class="hero-tech-icons" aria-label="Tecnologias do projeto">
                  @for (tech of project.technologies; track tech; let last = $last) {
                    <span class="tech-icon-item" [title]="tech">
                      <img
                        class="skill-icon-img"
                        [src]="getSkillIconUrl(tech)"
                        [alt]="tech"
                        loading="lazy"
                        width="20"
                        height="20"
                      />
                    </span>
                    @if (!last) {
                      <span class="tech-dot" aria-hidden="true">🞄</span>
                    }
                  }
                </div>
              </div>

              <!-- Área principal de ação: Desbloquear -> Barra fluida 0-100% -> Acessar aplicação -->
              <div class="access-action" aria-label="Acesso ao projeto">
                <div class="action-buttons-row">
                  @if (unlockState() === 'locked') {
                    <button
                      type="button"
                      class="access-button unlock-btn"
                      (click)="startUnlock()"
                    >
                      <span>Desbloquear projeto</span>
                      <ui-icon name="arrow" />
                    </button>
                  } @else if (unlockState() === 'unlocking') {
                    <div
                      class="ps4-progress-box"
                      role="progressbar"
                      aria-label="Desbloqueando projeto"
                      [attr.aria-valuenow]="progress()"
                      aria-valuemin="0"
                      aria-valuemax="100"
                    >
                      <div class="progress-header">
                        <span class="progress-label">Preparando {{ project.title }}...</span>
                        <span class="progress-percent">{{ progress() }}%</span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill" [style.width.%]="progress()">
                          <span class="progress-glow"></span>
                        </div>
                      </div>
                    </div>
                  } @else {
                    @if (project.liveUrl && safe(project.liveUrl)) {
                      <a
                        class="access-button unlocked-btn"
                        [href]="project.liveUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>Acessar aplicação</span>
                        <ui-icon name="arrow" />
                      </a>
                    } @else {
                      <button
                        class="access-button unlocked-btn"
                        disabled
                        aria-describedby="access-unavailable"
                      >
                        <span>Acessar aplicação</span>
                        <ui-icon name="arrow" />
                      </button>
                    }
                  }

                  @if (project.githubUrl && safe(project.githubUrl)) {
                    <a
                      class="access-button secondary"
                      [href]="project.githubUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ui-icon name="folderGit2" />
                      <span>Ver código no GitHub</span>
                    </a>
                  }
                </div>

                <button
                  class="hero-like-btn"
                  type="button"
                  aria-label="Ir para especificações"
                  (click)="scrollToSpecs()"
                >
                  <ui-icon name="info" />
                </button>
              </div>

              @if (unlockState() === 'unlocked' && (!project.liveUrl || !safe(project.liveUrl))) {
                <p id="access-unavailable" class="access-note">
                  Link de acesso ainda não disponibilizado.
                </p>
              }

              @if (unlockState() === 'unlocked') {
                <p class="unlocked-pill">
                  <ui-icon name="trophy" />
                  <span>Conquista desbloqueada: {{ project.trophyTitle || 'Projeto desbloqueado' }}</span>
                </p>
              } @else {
                <p class="hero-footnote">{{ project.description }}</p>
              }
            </div>

            <div class="hero-bottom-bar">
              <div class="hero-cover-badge">
                <img
                  class="access-cover"
                  [src]="project.coverImage"
                  [alt]="'Capa do projeto ' + project.title"
                  (error)="fallback($event)"
                >
                <div class="cover-badge-info">
                  <strong>{{ project.title }}</strong>
                  <span>{{ project.status ? statusLabels[project.status] : 'Portfólio' }}</span>
                </div>
              </div>

              <button class="details-scroll-cue" type="button" (click)="scrollToSpecs()">
                <span>Detalhes</span>
                <ui-icon name="chevronDown" />
              </button>

              <div class="hero-specs-mini">
                <div class="mini-stat">
                  <ui-icon name="codeTerminal" />
                  <span>{{ project.technologies.length }} tecnologias</span>
                </div>
                <div class="mini-stat">
                  <ui-icon name="globe" />
                  <span>Aplicação web</span>
                </div>
                <div class="mini-stat">
                  <ui-icon name="trophy" />
                  <span>{{ unlockState() === 'unlocked' ? 'Desbloqueado' : '1 conquista' }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <article class="content-body" id="project-specs">
          <section class="project-specifications" aria-labelledby="specifications-title">
            <h2 id="specifications-title">Especificações do projeto</h2>
            <dl class="specification-list">
              <div>
                <dt>Descrição</dt>
                <dd>{{ project.description }}</dd>
              </div>
              <div>
                <dt>Objetivo</dt>
                <dd>{{ project.objective || 'Ainda não informado.' }}</dd>
              </div>
              <div>
                <dt>Tecnologias principais</dt>
                <dd>
                  <ul class="specification-technologies">
                    @for (tech of project.technologies; track tech) {
                      <li>{{ tech }}</li>
                    }
                  </ul>
                </dd>
              </div>
              <div>
                <dt>Situação</dt>
                <dd>{{ project.status ? statusLabels[project.status] : 'Ainda não informada.' }}</dd>
              </div>
              <div>
                <dt>Funcionalidades</dt>
                <dd>
                  @if (project.features.length) {
                    <ul class="specification-features">
                      @for (feature of project.features; track feature) {
                        <li>{{ feature }}</li>
                      }
                    </ul>
                  } @else {
                    Ainda não detalhadas.
                  }
                </dd>
              </div>
            </dl>
          </section>

          @if (project.screenshots.length) {
            <section class="project-captures">
              <h2>Capturas de tela</h2>
              <div class="gallery">
                @for (src of project.screenshots; track src) {
                  <a [href]="src" target="_blank" rel="noopener noreferrer">
                    <img
                      [src]="src"
                      [alt]="'Captura de tela do projeto ' + project.title"
                      loading="lazy"
                      (error)="fallback($event)"
                    >
                  </a>
                }
              </div>
            </section>
          }
        </article>
      } @else {
        <!-- Demais telas internas do sistema -->
        <header class="content-header">
          <button class="back-button" (click)="back()">
            <ui-icon name="back" /> Voltar à Home
          </button>
          <span class="edition">DEV CONSOLE / SISTEMA</span>
          <a routerLink="/" class="mini-avatar" aria-label="Trocar usuário">
            <img src="/images/profile/visitor.svg" alt="Visitante">
          </a>
        </header>

        <article class="content-body">
          <p class="eyebrow">APLICATIVO DO SISTEMA</p>
          <h1>{{ title }}</h1>

          @if (page === 'about') {
            <div class="profile-intro">
              <img [src]="profile.avatar" alt="Avatar provisório do perfil">
              <div>
                <p class="eyebrow">PERFIL EM CONFIGURAÇÃO</p>
                <h2>{{ profile.name }}</h2>
                <p class="lead">{{ profile.role }}</p>
                <p>{{ profile.summary }}</p>
              </div>
            </div>
            <div class="detail-grid">
              <section class="glass-section">
                <h2>Minha trajetória</h2>
                <p>{{ profile.journey }}</p>
                <h3>Especialidades</h3>
                @if (profile.specialties.length) {
                  <div class="tags">
                    @for (item of profile.specialties; track item) {
                      <span>{{ item }}</span>
                    }
                  </div>
                } @else {
                  <p>[Adicione suas especialidades.]</p>
                }
              </section>
              <section class="glass-section">
                <h2>Próximo capítulo</h2>
                <p>{{ profile.goals }}</p>
                <a routerLink="/contact" class="text-link">Abrir contatos ↗</a>
              </section>
            </div>
          } @else if (page === 'technologies') {
            <p class="lead">Uma biblioteca para transformar ideias em experiências.</p>
            @for (category of categories; track category) {
              <section class="technology-category">
                <h2>{{ category }}</h2>
                <div class="technology-grid">
                  @for (tech of technologies; track tech.name) {
                    @if (tech.category === category) {
                      <button
                        class="technology-card"
                        [attr.aria-pressed]="selectedTech === tech.name"
                        (click)="selectedTech = selectedTech === tech.name ? '' : tech.name"
                      >
                        <span class="technology-icon">{{ tech.icon }}</span>
                        <strong>{{ tech.name }}</strong>
                        <small>{{ selectedTech === tech.name ? (tech.description || tech.category) : 'Ver categoria' }}</small>
                      </button>
                    }
                  }
                </div>
              </section>
            }
          } @else if (page === 'experience') {
            <p class="lead">Cada etapa traz novas formas de construir.</p>
            @for (item of experience; track $index) {
              <section class="glass-section">
                <p class="eyebrow">{{ item.period }}</p>
                <h2>{{ item.role }}</h2>
                <h3>{{ item.company }}</h3>
                <ul>
                  @for (task of item.responsibilities; track task) {
                    <li>{{ task }}</li>
                  }
                </ul>
                <div class="tags">
                  @for (tech of item.technologies; track tech) {
                    <span>{{ tech }}</span>
                  }
                </div>
                @if (item.results) {
                  <p>{{ item.results }}</p>
                }
              </section>
            } @empty {
              <section class="glass-section empty-state">
                <span class="empty-symbol">▤</span>
                <h2>Trajetória em preparação</h2>
                <p>As experiências profissionais ainda não foram cadastradas.</p>
                <small>Empresa, cargo, período e responsabilidades serão apresentados aqui.</small>
              </section>
            }
          } @else if (page === 'education') {
            @for (item of education; track $index) {
              <section class="glass-section">
                <p>{{ item.period }}</p>
                <h2>{{ item.course }}</h2>
                <p>{{ item.institution }}</p>
              </section>
            } @empty {
              <section class="glass-section empty-state">
                <span class="empty-symbol">◇</span>
                <h2>Conhecimento em construção</h2>
                <p>A formação acadêmica ainda não foi cadastrada.</p>
              </section>
            }
          } @else if (page === 'contact' || page === 'resume') {
            <p class="lead">
              {{ page === 'resume' ? 'O próximo capítulo começa com uma apresentação.' : 'Uma conversa pode ser o começo de um novo projeto.' }}
            </p>
            <div class="contact-grid">
              @for (link of availableContacts; track link.label) {
                <a
                  class="glass-section contact-link"
                  [href]="link.url"
                  [attr.target]="link.url.startsWith('mailto:') ? null : '_blank'"
                  rel="noopener noreferrer"
                >
                  <span>{{ link.icon }}</span>
                  <h2>{{ link.label }}</h2>
                  <span>↗</span>
                </a>
              } @empty {
                <section class="glass-section empty-state">
                  <span class="empty-symbol">{{ page === 'resume' ? '≡' : '↗' }}</span>
                  <h2>{{ page === 'resume' ? 'Currículo em preparação' : 'Canais em preparação' }}</h2>
                  <p>{{ page === 'resume' ? 'O PDF ainda não foi disponibilizado.' : 'Os links de contato ainda não foram cadastrados.' }}</p>
                  <small>Novos canais aparecerão aqui quando estiverem disponíveis.</small>
                </section>
              }
            </div>
          } @else {
            <section class="glass-section empty-state">
              <h2>Este aplicativo não foi encontrado</h2>
              <p>Volte à biblioteca para continuar explorando.</p>
              <a routerLink="/home" class="primary-button">Abrir biblioteca</a>
            </section>
          }
        </article>

        <footer class="content-footer">
          <kbd>esc</kbd> Voltar <span>DEV CONSOLE · PORTFÓLIO INTERATIVO</span>
        </footer>
      }
    </main>
  `,
})
export class Content {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(ConsoleStore);
  private readonly sound = inject(SoundService);
  private readonly navigation = inject(NavigationService);

  readonly page = this.route.snapshot.url[0]?.path ?? '';
  readonly project = projects.find(p => p.slug === this.route.snapshot.paramMap.get('slug'));
  readonly title =
    this.project?.title ??
    mediaApps.find(a => a.id === this.page)?.title ??
    'Destino não encontrado';
  readonly profile = profile;
  readonly technologies = technologies;
  readonly categories = [...new Set(technologies.map(t => t.category))];
  readonly experience = experience;
  readonly education = education;
  readonly safe = safeUrl;
  selectedTech = '';
  readonly availableContacts = contacts.filter(
    c =>
      c.enabled &&
      safeUrl(c.url) &&
      (this.page !== 'resume' || c.url.toLowerCase().split('?')[0].endsWith('.pdf'))
  );
  readonly statusLabels = {
    development: 'Em desenvolvimento',
    completed: 'Concluído',
    archived: 'Arquivado',
    evolution: 'Em evolução'
  };

  readonly unlockState = signal<'locked' | 'unlocking' | 'unlocked'>(
    this.project && this.store.isProjectUnlocked(this.project.id) ? 'unlocked' : 'locked'
  );
  readonly progress = signal(this.unlockState() === 'unlocked' ? 100 : 0);
  readonly trophyVisible = signal(false);

  private rafId = 0;
  private trophyTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    if (this.project) {
      if (this.store.tab() !== 'games') this.store.setTab('games');
      this.store.selectedId.set(this.project.id);
    } else if (mediaApps.some(a => a.id === this.page)) {
      this.store.selectedId.set(this.page);
    }
    inject(Title).setTitle(this.title + ' | Dev Console');
    inject(Meta).updateTag({
      name: 'description',
      content: this.project?.description ?? 'Explore ' + this.title + ' no portfólio Dev Console.',
    });

    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.rafId);
      clearTimeout(this.trophyTimer);
    });
  }

  startUnlock() {
    if (!this.project || this.unlockState() !== 'locked') return;
    this.sound.playConfirm();

    if (this.store.reducedMotion()) {
      this.completeUnlock();
      return;
    }

    this.unlockState.set('unlocking');
    this.progress.set(0);
    const duration = 1650;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Curva fluida estilo barra de instalação do PS4 (início ágil, meio suave, final firme)
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      this.progress.set(Math.min(100, Math.round(eased * 100)));
      if (t < 1) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.completeUnlock();
      }
    };

    this.rafId = requestAnimationFrame(step);
  }

  private completeUnlock() {
    if (!this.project) return;
    this.progress.set(100);
    this.unlockState.set('unlocked');
    this.store.markProjectUnlocked(this.project.id);
    this.sound.playTrophy();
    this.trophyVisible.set(true);
    clearTimeout(this.trophyTimer);
    this.trophyTimer = setTimeout(() => this.trophyVisible.set(false), 5500);
  }

  getSkillIconUrl(tech: string): string {
    const t = tech.toLowerCase();
    let id = 'devicon';
    if (t.includes('angular')) id = 'angular';
    else if (t.includes('typescript')) id = 'ts';
    else if (t.includes('.net') || t.includes('dotnet')) id = 'dotnet';
    else if (t.includes('c#')) id = 'cs';
    else if (t.includes('postgres')) id = 'postgres';
    else if (t.includes('supabase')) id = 'supabase';
    else if (t.includes('docker')) id = 'docker';
    else if (t.includes('action') || t.includes('git')) id = 'githubactions';
    else if (t.includes('python')) id = 'py';
    else if (t.includes('entity')) id = 'dotnet';
    else if (t.includes('jwt') || t.includes('auth')) id = 'security';
    return `https://skillicons.dev/icons?i=${id}`;
  }

  back() {
    this.sound.playBack();
    void this.router.navigateByUrl('/home');
  }

  scrollToSpecs() {
    document.getElementById('project-specs')?.scrollIntoView({ behavior: 'smooth' });
  }

  scrollToHero() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openApplication() {
    if (this.project?.liveUrl && this.safe(this.project.liveUrl)) {
      window.open(this.project.liveUrl, '_blank', 'noopener,noreferrer');
    }
  }

  openGithub() {
    if (this.project?.githubUrl && this.safe(this.project.githubUrl)) {
      window.open(this.project.githubUrl, '_blank', 'noopener,noreferrer');
    }
  }

  readonly mediaOpen = signal<boolean>(false);

  openMedia() {
    if (this.project?.videoUrl) {
      this.sound.playConfirm();
      this.mediaOpen.set(true);
    } else {
      this.scrollToSpecs();
    }
  }

  closeMedia() {
    this.sound.playBack();
    this.mediaOpen.set(false);
  }

  nextProject() {
    if (!this.project) return;
    const currentIndex = projects.findIndex(p => p.id === this.project!.id);
    if (currentIndex === -1) return;
    const next = projects[(currentIndex + 1) % projects.length];
    this.sound.playMove();
    void this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      void this.router.navigate(['/projects', next.slug]);
    });
  }

  prevProject() {
    if (!this.project) return;
    const currentIndex = projects.findIndex(p => p.id === this.project!.id);
    if (currentIndex === -1) return;
    const prev = projects[(currentIndex - 1 + projects.length) % projects.length];
    this.sound.playMove();
    void this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      void this.router.navigate(['/projects', prev.slug]);
    });
  }

  private focusNextButton(direction: 1 | -1): boolean {
    const focusable = Array.from(
      document.querySelectorAll<HTMLElement>('.access-action .access-button, .access-action .hero-like-btn')
    ).filter(el => el.offsetParent !== null);
    if (!focusable.length) return false;
    const currentIndex = focusable.findIndex(el => el === document.activeElement);
    if (currentIndex === -1) {
      if (direction === 1) {
        focusable[0]?.focus();
        this.sound.playMove();
        return true;
      }
      return false;
    }
    const nextIndex = currentIndex + direction;
    if (nextIndex >= 0 && nextIndex < focusable.length) {
      focusable[nextIndex].focus();
      this.sound.playMove();
      return true;
    }
    return false;
  }

  fallback(e: Event) {
    (e.target as HTMLImageElement).src = '/images/projects/fallback.svg';
  }

  @HostListener('document:keydown', ['$event'])
  key(e: KeyboardEvent) {
    if ((e.target as HTMLElement)?.matches('input,textarea,[contenteditable]')) {
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.mediaOpen()) {
        this.closeMedia();
      } else {
        this.back();
      }
      return;
    }

    if (!this.project) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      if (
        document.activeElement instanceof HTMLElement &&
        (document.activeElement.matches('.access-action .access-button, .access-action .hero-like-btn') ||
          document.activeElement.classList.contains('back-button') ||
          document.activeElement.classList.contains('media-top-cue'))
      ) {
        document.activeElement.click();
      } else if (this.unlockState() === 'locked') {
        this.startUnlock();
      } else if (this.unlockState() === 'unlocked') {
        this.openApplication();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const backBtn = document.querySelector<HTMLElement>('.project-top-bar .back-button');
      const mediaBtn = document.querySelector<HTMLElement>('.media-top-cue');
      const actionBtn = document.querySelector<HTMLElement>('.access-action .access-button, .access-action .hero-like-btn');
      if (document.activeElement === backBtn || document.activeElement === mediaBtn) {
        actionBtn?.focus();
        this.sound.playMove();
      } else {
        this.scrollToSpecs();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const backBtn = document.querySelector<HTMLElement>('.project-top-bar .back-button');
      if (window.scrollY > 80) {
        this.scrollToHero();
      }
      backBtn?.focus();
      this.sound.playMove();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const backBtn = document.querySelector<HTMLElement>('.project-top-bar .back-button');
      const mediaBtn = document.querySelector<HTMLElement>('.media-top-cue');
      if (document.activeElement === backBtn) {
        mediaBtn?.focus();
        this.sound.playMove();
      } else if (document.activeElement === mediaBtn) {
        this.nextProject();
      } else if (!this.focusNextButton(1)) {
        this.nextProject();
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const backBtn = document.querySelector<HTMLElement>('.project-top-bar .back-button');
      const mediaBtn = document.querySelector<HTMLElement>('.media-top-cue');
      if (document.activeElement === mediaBtn) {
        backBtn?.focus();
        this.sound.playMove();
      } else if (document.activeElement === backBtn) {
        this.prevProject();
      } else if (!this.focusNextButton(-1)) {
        this.prevProject();
      }
    }
  }
}
