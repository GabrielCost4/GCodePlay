import { Component, computed, DestroyRef, HostListener, inject, signal } from '@angular/core';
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
import { Technology, TechnologyContact } from '../../core/models/content';
import { Icon } from '../../shared/icon';
import { NavigationService } from '../../core/services/navigation.service';
import { SoundService } from '../../core/services/sound.service';
import { ConsoleStore } from '../../core/state/console.store';

@Component({
  standalone: true,
  imports: [RouterLink, Icon],
  styleUrls: ['./project-access.scss', './technologies.scss'],
  template: `
    <main
      class="content-screen"
      [class.project-access]="!!project"
      [class.tech-screen]="page === 'technologies'"
      [class.exp-screen]="page === 'experience' || page === 'education'"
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

        <!-- Balão de aviso amarelo (canto superior direito) -->
        @if (mediaNoticeVisible()) {
          <aside class="ps4-media-toast" role="status" aria-live="polite">
            <div class="media-toast-icon" aria-hidden="true">
              <ui-icon name="alertTriangle" />
            </div>
            <div class="media-toast-copy">
              <span class="media-toast-kicker">Em breve</span>
              <strong>No momento este projeto ainda não tem uma demonstração!</strong>
            </div>
            <button
              type="button"
              class="media-toast-close"
              aria-label="Fechar aviso"
              (click)="closeMediaNotice()"
            >
              <ui-icon name="close" />
            </button>
          </aside>
        }

        <!-- Tela de Projeto estilo PS4 Store / Detalhes -->
        <section [class]="'ps4-project-hero project-' + project.id">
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
                  @if (!project.liveUrl || !safe(project.liveUrl)) {
                    <button
                      class="access-button unlocked-btn"
                      disabled
                      aria-describedby="access-unavailable"
                    >
                      <span>Acessar aplicação</span>
                      <ui-icon name="arrow" />
                    </button>
                  } @else if (unlockState() === 'locked') {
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
                    <a
                      class="access-button unlocked-btn"
                      [href]="project.liveUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Acessar aplicação</span>
                      <ui-icon name="arrow" />
                    </a>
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

              @if (!project.liveUrl || !safe(project.liveUrl)) {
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
                    Ainda não especificadas.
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
      } @else if (page === 'technologies') {
        <!-- Linhas sutis cobre nos cantos superior direito e inferior esquerdo -->
        <svg class="tech-bg-lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          <path d="M1120,-10 C1230,65 1330,145 1455,220" fill="none" stroke="rgba(224,132,70,0.28)" stroke-width="1"/>
          <path d="M1220,-10 C1310,75 1380,155 1455,245" fill="none" stroke="rgba(224,132,70,0.18)" stroke-width="1"/>
          <path d="M1325,-10 L1455,150" fill="none" stroke="rgba(224,132,70,0.22)" stroke-width="1"/>
          <path d="M-15,675 C85,755 190,830 315,915" fill="none" stroke="rgba(224,132,70,0.24)" stroke-width="1"/>
          <path d="M-15,720 C70,795 155,855 265,915" fill="none" stroke="rgba(224,132,70,0.16)" stroke-width="1"/>
          <path d="M-15,775 L165,915" fill="none" stroke="rgba(224,132,70,0.22)" stroke-width="1"/>
        </svg>

        <!-- Barra superior igual à tela inicial com fundo preto -->
        <header class="tech-function-bar">
          <div class="tech-status-left">
            <span class="tech-plus-icon" title="Plus">
              <ui-icon name="plus" />
            </span>
            <button
              type="button"
              class="tech-info-icon"
              aria-label="Voltar à Home"
              (click)="back()"
              title="Voltar à Home"
            >
              <ui-icon name="info" />
            </button>
          </div>

          <nav class="tech-function-items" aria-label="Navegação principal">
            <button
              type="button"
              aria-label="Mídia"
              (click)="goToHomeTab('media')"
              title="Biblioteca de Mídia"
            >
              <ui-icon name="folder" />
            </button>

            <button
              type="button"
              aria-label="Pesquisar aplicativos"
              (click)="openHomePanel('search')"
              title="Pesquisar aplicativos"
            >
              <ui-icon name="search" />
            </button>

            <a
              routerLink="/about"
              class="tech-user-btn"
              aria-label="Perfil do usuário"
              title="Perfil do Usuário"
            >
              <span class="tech-user-face">
                <span class="face-eye left"></span>
                <span class="face-eye right"></span>
                <span class="face-mouth"></span>
              </span>
              <span class="user-text">User</span>
            </a>

            <a
              routerLink="/technologies"
              class="active"
              aria-current="page"
              aria-label="Minhas tecnologias"
              title="Minhas tecnologias"
            >
              <ui-icon name="trophy" />
            </a>

            <button
              type="button"
              aria-label="Configurações"
              (click)="openHomePanel('settings')"
              title="Configurações"
            >
              <ui-icon name="settings" />
            </button>
          </nav>

          <div class="tech-clock-area">
            <time>{{ clock() }}</time>
          </div>
        </header>

        <!-- Conteúdo principal em carrossel -->
        <section class="tech-stage" aria-labelledby="tech-page-title">
          <div class="tech-heading-block">
            <div class="tech-heading-lead">
              <ui-icon name="layers" class="tech-heading-icon" />
              <div class="tech-heading-copy">
                <h1 id="tech-page-title">Minhas tecnologias</h1>
                <p>Stack técnica, linguagens e ferramentas que aplico em produção e projetos.</p>
              </div>
            </div>
            <div class="tech-heading-actions">
              <div class="tech-filter-dropdown" (click)="$event.stopPropagation()">
                <button
                  type="button"
                  class="tech-filter-trigger"
                  [class.open]="filterMenuOpen()"
                  [class.has-filter]="selectedCategory() !== 'Todas'"
                  [attr.aria-expanded]="filterMenuOpen()"
                  aria-haspopup="menu"
                  (click)="toggleFilterMenu()"
                >
                  <ui-icon name="filter" />
                  <span>{{ selectedCategory() === 'Todas' ? 'Filtrar' : selectedCategory() }}</span>
                  <ui-icon name="chevronDown" class="filter-chevron" />
                </button>

                @if (filterMenuOpen()) {
                  <div class="tech-filter-menu" role="menu" aria-label="Filtrar por tipo">
                    @for (filter of techFilters; track filter) {
                      <button
                        type="button"
                        class="tech-filter-option"
                        role="menuitemradio"
                        [class.active]="selectedCategory() === filter"
                        [attr.aria-checked]="selectedCategory() === filter"
                        (click)="setTechFilter(filter)"
                      >
                        <span>{{ filter }}</span>
                        <span class="tech-filter-count">{{ getFilterCount(filter) }}</span>
                      </button>
                    }
                  </div>
                }
              </div>

              <span class="tech-counter-pill">
                {{ selectedTechIndex() + 1 }} / {{ filteredTechnologies().length }} · {{ selectedTechnology().category }}
              </span>
            </div>
          </div>

          <div class="tech-carousel-shell">
            <button
              type="button"
              class="carousel-arrow"
              aria-label="Página anterior de tecnologias"
              [disabled]="techPage() === 0"
              (click)="prevTechPage()"
            >
              <ui-icon name="chevronLeft" />
            </button>

            <div class="tech-cards-row" role="list" aria-label="Lista de tecnologias">
              @for (tech of visibleTechnologies(); track tech.name) {
                <div
                  class="uiverse-card"
                  role="listitem"
                  [class.selected]="selectedTechnology().name === tech.name"
                  [class.flipped]="flippedTech() === tech.name"
                >
                  <button
                    type="button"
                    class="uiverse-card-btn"
                    [attr.aria-label]="tech.name + ' - ' + (flippedTech() === tech.name ? 'Ocultar detalhes' : 'Ver detalhes')"
                    [attr.aria-pressed]="flippedTech() === tech.name"
                    (click)="onTechCardClick(tech)"
                  >
                    <!-- Frente do card -->
                    <div class="uiverse-face-front">
                      <svg class="card-silk-svg" viewBox="0 0 240 340" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M-10,120 C24,78 72,62 128,44 C156,35 178,18 194,-10" fill="none" stroke="rgba(224,142,90,0.28)" stroke-width="1"/>
                        <path d="M126,348 C156,310 184,288 250,264" fill="none" stroke="rgba(224,142,90,0.2)" stroke-width="1"/>
                      </svg>

                      <div class="uiverse-front-inner">
                        <span class="card-top-pill">{{ tech.category }}</span>

                        <div class="uiverse-front-center">
                          <div class="tech-logo-wrap">
                            @if (tech.iconUrl && !failedIcons().has(tech.name)) {
                              <img
                                class="tech-logo-img"
                                [class.invert-icon]="tech.name === 'GitHub'"
                                [class.scale-icon]="tech.name === 'Clean Architecture'"
                                [src]="tech.iconUrl"
                                [alt]="tech.name"
                                loading="lazy"
                                (error)="onTechIconError(tech.name)"
                              >
                            } @else {
                              <span class="tech-logo-fallback">{{ tech.icon }}</span>
                            }
                          </div>
                          <h2 class="tech-name">{{ tech.name }}</h2>
                          <span class="tech-category-mini">{{ tech.category }}</span>
                          <span class="card-copper-line" aria-hidden="true"></span>
                        </div>

                        <div class="uiverse-front-hint">
                          <span class="action-key-badge">Enter</span>
                          <span>Ver detalhes</span>
                        </div>
                      </div>
                    </div>

                    <!-- Verso do card -->
                    <div class="uiverse-face-back">
                      <div class="uiverse-back-content">
                        <span class="uiverse-badge">{{ tech.category }}</span>

                        <div class="uiverse-back-panel">
                          <div class="uiverse-back-head">
                            <div class="uiverse-back-brand">
                              @if (tech.iconUrl && !failedIcons().has(tech.name)) {
                                <img
                                  class="uiverse-back-logo"
                                  [class.invert-icon]="tech.name === 'GitHub'"
                                  [class.scale-icon]="tech.name === 'Clean Architecture'"
                                  [src]="tech.iconUrl"
                                  [alt]="tech.name"
                                  loading="lazy"
                                  (error)="onTechIconError(tech.name)"
                                >
                              } @else {
                                <span class="uiverse-back-fallback">{{ tech.icon }}</span>
                              }
                              <span class="uiverse-back-sep" aria-hidden="true"></span>
                              <strong>{{ tech.name }}</strong>
                            </div>
                            <span class="action-key-badge">Enter</span>
                          </div>

                          <div class="uiverse-back-body">
                            <div class="uiverse-back-section">
                              <span class="uiverse-usage-label">
                                <ui-icon name="layers" />
                                <span>Para que uso</span>
                              </span>
                              <p class="uiverse-usage-text">{{ tech.usage }}</p>
                            </div>

                            <div class="uiverse-card-footer">
                              <span class="uiverse-contact-label">
                                <ui-icon name="briefcase" />
                                <span>Onde uso</span>
                              </span>
                              <span class="tech-contact-badge">
                                {{ techContactLabel(tech.contact) }}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              }
            </div>

            <button
              type="button"
              class="carousel-arrow"
              aria-label="Próxima página de tecnologias"
              [disabled]="techPage() >= techPages().length - 1"
              (click)="nextTechPage()"
            >
              <ui-icon name="chevronRight" />
            </button>
          </div>

          <div
            class="tech-pagination"
            [class.hidden]="techPages().length <= 1"
            role="tablist"
            aria-label="Páginas de tecnologias"
          >
            @for (pageIdx of techPages(); track pageIdx) {
              <button
                type="button"
                class="tech-dot-btn"
                role="tab"
                [class.active]="techPage() === pageIdx"
                [attr.aria-selected]="techPage() === pageIdx"
                [attr.aria-label]="'Página ' + (pageIdx + 1)"
                (click)="goToTechPage(pageIdx)"
              ></button>
            }
          </div>
        </section>

        <footer class="tech-footer">
          <div class="tech-footer-prompts">
            <span class="tech-prompt-item">
              <span class="tech-prompt-key">Enter</span>
              <span>{{ flippedTech() ? 'Virar para frente' : 'Ver detalhes' }}</span>
            </span>
            <span class="tech-prompt-item">
              <span class="tech-prompt-key">← →</span>
              <span>Selecionar</span>
            </span>
            <span class="tech-prompt-item">
              <span class="tech-prompt-key">Esc</span>
              <span>Voltar</span>
            </span>
          </div>
        </footer>
      } @else if (page === 'experience') {
        <header class="tech-function-bar">
          <div class="tech-status-left">
            <span class="tech-plus-icon" title="Plus">
              <ui-icon name="plus" />
            </span>
            <button
              type="button"
              class="tech-info-icon"
              aria-label="Voltar à Home"
              (click)="back()"
              title="Voltar à Home"
            >
              <ui-icon name="info" />
            </button>
          </div>

          <nav class="tech-function-items" aria-label="Navegação principal">
            <button
              type="button"
              aria-label="Mídia"
              (click)="goToHomeTab('media')"
              title="Biblioteca de Mídia"
            >
              <ui-icon name="folder" />
            </button>

            <button
              type="button"
              aria-label="Pesquisar aplicativos"
              (click)="openHomePanel('search')"
              title="Pesquisar aplicativos"
            >
              <ui-icon name="search" />
            </button>

            <a
              routerLink="/about"
              class="tech-user-btn"
              aria-label="Perfil do usuário"
              title="Perfil do Usuário"
            >
              <span class="tech-user-face">
                <span class="face-eye left"></span>
                <span class="face-eye right"></span>
                <span class="face-mouth"></span>
              </span>
              <span class="user-text">User</span>
            </a>

            <a
              routerLink="/technologies"
              aria-label="Minhas tecnologias"
              title="Minhas tecnologias"
            >
              <ui-icon name="trophy" />
            </a>

            <button
              type="button"
              aria-label="Configurações"
              (click)="openHomePanel('settings')"
              title="Configurações"
            >
              <ui-icon name="settings" />
            </button>
          </nav>

          <div class="tech-clock-area">
            <time>{{ clock() }}</time>
          </div>
        </header>

        <section class="exp-stage" aria-labelledby="exp-page-title">
          <div class="exp-page-head">
            <span class="exp-head-bar" aria-hidden="true"></span>
            <div>
              <h1 id="exp-page-title">Experiência profissional</h1>
              <p class="exp-subtitle">Trajetória e entregas em ambiente corporativo.</p>
            </div>
          </div>

          <div class="exp-list">
            @for (item of experience; track $index) {
              <article class="exp-card">
                <header class="exp-card-top">
                  <div class="exp-identity">
                    @if (item.logo) {
                      <img class="exp-logo" [src]="item.logo" [alt]="'Logo ' + item.company" width="56" height="56">
                    } @else {
                      <span class="exp-monogram" aria-hidden="true">{{ item.company.slice(0, 1) }}</span>
                    }
                    <div class="exp-titles">
                      <h2>{{ item.role }}</h2>
                      <p class="exp-company">{{ item.company }}</p>
                      <div class="exp-loc-row">
                        <span class="exp-loc-item">
                          <ui-icon name="mapPin" />
                          <span>Barra Bonita, SP</span>
                        </span>
                        <span class="exp-loc-divider" aria-hidden="true"></span>
                        <span class="exp-loc-item">
                          <ui-icon name="monitor" />
                          <span>Presencial</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="exp-time">
                    <span class="exp-period">
                      <ui-icon name="calendar" />
                      <span>{{ item.period }}</span>
                    </span>
                    @if (item.current) {
                      <span class="exp-live"><span class="exp-live-dot" aria-hidden="true"></span>Atual</span>
                    }
                  </div>
                </header>

                <div class="exp-section">
                  <h3 class="exp-section-title">
                    <ui-icon name="layers" />
                    <span>Principais entregas</span>
                  </h3>

                  <div class="exp-grid">
                    @for (task of item.responsibilities; track task; let i = $index) {
                      <div class="exp-item">
                        <span class="exp-item-num">0{{ i + 1 }}</span>
                        <p>{{ task }}</p>
                      </div>
                    }
                  </div>
                </div>

                <div class="exp-section exp-section-stack">
                  <h3 class="exp-section-title">
                    <ui-icon name="code" />
                    <span>Tecnologias e práticas</span>
                  </h3>

                  <div class="exp-stack" aria-label="Tecnologias e práticas">
                    @for (tech of item.technologies; track tech) {
                      <span>{{ tech }}</span>
                    }
                  </div>
                </div>
              </article>
            } @empty {
              <article class="exp-card exp-empty">
                <h2>Trajetória em preparação</h2>
                <p>As experiências profissionais ainda não foram cadastradas.</p>
              </article>
            }
          </div>
        </section>
      } @else if (page === 'education') {
        <header class="tech-function-bar">
          <div class="tech-status-left">
            <span class="tech-plus-icon" title="Plus">
              <ui-icon name="plus" />
            </span>
            <button
              type="button"
              class="tech-info-icon"
              aria-label="Voltar à Home"
              (click)="back()"
              title="Voltar à Home"
            >
              <ui-icon name="info" />
            </button>
          </div>

          <nav class="tech-function-items" aria-label="Navegação principal">
            <button
              type="button"
              aria-label="Mídia"
              (click)="goToHomeTab('media')"
              title="Biblioteca de Mídia"
            >
              <ui-icon name="folder" />
            </button>

            <button
              type="button"
              aria-label="Pesquisar aplicativos"
              (click)="openHomePanel('search')"
              title="Pesquisar aplicativos"
            >
              <ui-icon name="search" />
            </button>

            <a
              routerLink="/about"
              class="tech-user-btn"
              aria-label="Perfil do usuário"
              title="Perfil do Usuário"
            >
              <span class="tech-user-face">
                <span class="face-eye left"></span>
                <span class="face-eye right"></span>
                <span class="face-mouth"></span>
              </span>
              <span class="user-text">User</span>
            </a>

            <a
              routerLink="/technologies"
              aria-label="Minhas tecnologias"
              title="Minhas tecnologias"
            >
              <ui-icon name="trophy" />
            </a>

            <button
              type="button"
              aria-label="Configurações"
              (click)="openHomePanel('settings')"
              title="Configurações"
            >
              <ui-icon name="settings" />
            </button>
          </nav>

          <div class="tech-clock-area">
            <time>{{ clock() }}</time>
          </div>
        </header>

        <section class="exp-stage edu-stage" aria-labelledby="edu-page-title">
          <div class="edu-page-head">
            <span class="edu-head-icon-box" aria-hidden="true">
              <ui-icon name="graduation" />
            </span>
            <span class="exp-head-bar" aria-hidden="true"></span>
            <div>
              <h1 id="edu-page-title">Formação</h1>
              <p class="exp-subtitle">Base acadêmica e formação técnica em engenharia e desenvolvimento de software.</p>
            </div>
          </div>

          <div class="edu-timeline">
            @for (item of education; track item.institution; let i = $index; let last = $last) {
              <article class="edu-row" [class.last]="last" [style.--edu-step]="education.length - 1 - i">
                <div class="edu-axis-col" aria-hidden="true">
                  <span class="edu-axis-dot"></span>
                  <span class="edu-axis-line"></span>
                </div>

                <div class="edu-entry-col">
                  <header class="edu-entry-head">
                    <div class="edu-entry-brand">
                      @if (item.logo) {
                        <img class="edu-logo-img" [src]="item.logo" [alt]="'Logo ' + item.institution" width="52" height="52">
                      } @else {
                        <span class="edu-badge-logo" [style.background]="item.logoColor || '#1d4ed8'">{{ item.monogram }}</span>
                      }
                      <span class="edu-brand-sep" aria-hidden="true"></span>
                      <div>
                        <h2>{{ item.course }}</h2>
                        <p class="edu-institution">{{ item.institution }}</p>
                      </div>
                    </div>

                    <div class="edu-head-meta">
                      <span class="edu-date-pill">
                        <ui-icon name="calendar" />
                        <span>{{ item.period }}</span>
                      </span>
                      @if (item.current) {
                        <span class="exp-live edu-status-pill">
                          <ui-icon name="clock" />
                          <span>Em andamento</span>
                        </span>
                      } @else {
                        <span class="edu-done-pill edu-status-pill">
                          <ui-icon name="checkCircle" />
                          <span>Concluído</span>
                        </span>
                      }
                    </div>
                  </header>

                  <p class="edu-summary">{{ item.summary }}</p>

                  <div class="edu-details-split">
                    <div class="edu-details-col">
                      <h3 class="exp-section-title">
                        <ui-icon name="bookOpen" />
                        <span>Foco da formação</span>
                      </h3>
                      <ul class="edu-bullets">
                        @for (point of item.highlights; track point) {
                          <li>{{ point }}</li>
                        }
                      </ul>
                    </div>

                    <div class="edu-details-col edu-skills-col">
                      <h3 class="exp-section-title">
                        <ui-icon name="code" />
                        <span>Competências</span>
                      </h3>
                      <div class="exp-stack">
                        @for (skill of item.skills; track skill) {
                          <span>{{ skill }}</span>
                        }
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            }
          </div>
        </section>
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
  readonly firstProjectSlug = projects[0]?.slug ?? 'vetra-ai';
  readonly displayUserName = profile.name.startsWith('[') ? 'Visitante' : profile.name;

  readonly techPageSize = 5;
  readonly techFilters = [
    'Todas',
    'Backend & IA',
    'Backend',
    'DevOps e ferramentas',
    'Arquitetura',
    'Banco de dados',
    'Frontend',
  ];
  readonly selectedCategory = signal<string>('Todas');
  readonly filterMenuOpen = signal(false);
  readonly selectedTechIndex = signal(0);
  readonly flippedTech = signal('');
  readonly failedIcons = signal<Set<string>>(new Set());
  readonly clock = signal('');

  readonly filteredTechnologies = computed(() =>
    technologies.filter(t => this.matchesTechFilter(t, this.selectedCategory()))
  );
  readonly techPages = computed(() =>
    Array.from(
      { length: Math.max(1, Math.ceil(this.filteredTechnologies().length / this.techPageSize)) },
      (_, i) => i
    )
  );
  readonly techPage = computed(() => Math.floor(this.selectedTechIndex() / this.techPageSize));
  readonly selectedTechnology = computed(
    () => this.filteredTechnologies()[this.selectedTechIndex()] ?? this.filteredTechnologies()[0]
  );
  readonly visibleTechnologies = computed(() => {
    const start = this.techPage() * this.techPageSize;
    return this.filteredTechnologies().slice(start, start + this.techPageSize);
  });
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
  readonly mediaNoticeVisible = signal(false);

  private rafId = 0;
  private trophyTimer: ReturnType<typeof setTimeout> | undefined;
  private mediaNoticeTimer: ReturnType<typeof setTimeout> | undefined;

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

    const tick = () =>
      this.clock.set(
        new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );
    tick();
    const clockTimer = setInterval(tick, 30000);

    inject(DestroyRef).onDestroy(() => {
      clearInterval(clockTimer);
      cancelAnimationFrame(this.rafId);
      clearTimeout(this.trophyTimer);
      clearTimeout(this.mediaNoticeTimer);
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
    if (t.includes('rabbitmq')) {
      return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rabbitmq/rabbitmq-original.svg';
    }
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

  backHistory() {
    this.sound.playBack();
    this.navigation.back();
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
      this.sound.playBack();
      this.mediaNoticeVisible.set(true);
      clearTimeout(this.mediaNoticeTimer);
      this.mediaNoticeTimer = setTimeout(() => this.mediaNoticeVisible.set(false), 4200);
    }
  }

  closeMediaNotice() {
    clearTimeout(this.mediaNoticeTimer);
    this.mediaNoticeVisible.set(false);
    this.sound.playBack();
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
      document.querySelectorAll<HTMLElement>('.access-action .access-button:not(:disabled), .access-action .hero-like-btn:not(:disabled)')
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

  goToHomeTab(tab: 'games' | 'media') {
    this.store.setTab(tab);
    this.sound.playConfirm();
    void this.router.navigateByUrl('/home');
  }

  openHomePanel(panel: 'search' | 'settings') {
    this.store.requestedPanel.set(panel);
    this.sound.playConfirm();
    void this.router.navigateByUrl('/home');
  }

  onTechIconError(name: string) {
    this.failedIcons.update(prev => {
      const next = new Set(prev);
      next.add(name);
      return next;
    });
  }

  techContactLabel(contact: TechnologyContact): string {
    if (contact === 'Ambos') return 'Trabalho e Projetos';
    return contact;
  }

  toggleFilterMenu() {
    this.filterMenuOpen.update(v => !v);
    this.sound.playMove();
  }

  private matchesTechFilter(tech: Technology, filter: string): boolean {
    if (filter === 'Todas') return true;
    return tech.category === filter || !!tech.filterCategories?.includes(filter);
  }

  getFilterCount(category: string): number {
    return technologies.filter(t => this.matchesTechFilter(t, category)).length;
  }

  setTechFilter(category: string) {
    this.filterMenuOpen.set(false);
    if (this.selectedCategory() === category) return;
    this.selectedCategory.set(category);
    this.selectedTechIndex.set(0);
    this.flippedTech.set('');
    this.sound.playMove();
  }

  @HostListener('document:click')
  closeFilterMenuOnOutsideClick() {
    if (this.filterMenuOpen()) {
      this.filterMenuOpen.set(false);
    }
  }

  onTechCardClick(tech: Technology) {
    const list = this.filteredTechnologies();
    const index = list.findIndex(t => t.name === tech.name);
    if (index === -1) return;
    if (this.selectedTechIndex() !== index) {
      this.selectedTechIndex.set(index);
      this.flippedTech.set('');
      this.sound.playMove();
      return;
    }
    this.toggleFlipCurrentTech();
  }

  toggleFlipCurrentTech() {
    const current = this.selectedTechnology();
    if (!current) return;
    if (this.flippedTech() === current.name) {
      this.flippedTech.set('');
      this.sound.playBack();
    } else {
      this.flippedTech.set(current.name);
      this.sound.playConfirm();
    }
  }

  moveTechSelection(delta: 1 | -1) {
    const list = this.filteredTechnologies();
    if (!list.length) return;
    const next = (this.selectedTechIndex() + delta + list.length) % list.length;
    this.selectedTechIndex.set(next);
    this.flippedTech.set('');
    this.sound.playMove();
  }

  goToTechPage(pageIdx: number) {
    if (pageIdx < 0 || pageIdx >= this.techPages().length) return;
    this.selectedTechIndex.set(pageIdx * this.techPageSize);
    this.flippedTech.set('');
    this.sound.playMove();
  }

  prevTechPage() {
    this.goToTechPage(this.techPage() - 1);
  }

  nextTechPage() {
    this.goToTechPage(this.techPage() + 1);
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
      } else if (this.page === 'technologies' && this.filterMenuOpen()) {
        this.filterMenuOpen.set(false);
        this.sound.playBack();
      } else if (this.page === 'technologies' && this.flippedTech()) {
        this.flippedTech.set('');
        this.sound.playBack();
      } else {
        this.backHistory();
      }
      return;
    }

    if (this.page === 'technologies') {
      const activeEl = document.activeElement as HTMLElement | null;
      const inTopBar = !!activeEl?.closest('.tech-function-bar');

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!inTopBar) {
          document.querySelector<HTMLElement>('.tech-function-items button, .tech-function-items a')?.focus();
          this.sound.playMove();
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (inTopBar) {
          document.querySelector<HTMLElement>('.uiverse-card.selected .uiverse-card-btn')?.focus();
          this.sound.playMove();
        }
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (inTopBar) {
          const items = Array.from(
            document.querySelectorAll<HTMLElement>('.tech-function-bar button, .tech-function-bar a')
          );
          const idx = items.indexOf(activeEl!);
          const delta = e.key === 'ArrowRight' ? 1 : -1;
          items[(idx + delta + items.length) % items.length]?.focus();
          this.sound.playMove();
        } else {
          this.moveTechSelection(e.key === 'ArrowRight' ? 1 : -1);
        }
      } else if (e.key === 'Enter') {
        if (
          activeEl &&
          activeEl.matches('.tech-function-bar a, .tech-function-bar button, .tech-filter-trigger, .tech-filter-option, .carousel-arrow, .tech-dot-btn')
        ) {
          return;
        }
        e.preventDefault();
        this.toggleFlipCurrentTech();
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
      const actionBtn = document.querySelector<HTMLElement>(
        '.access-action .access-button:not(:disabled), .access-action .hero-like-btn:not(:disabled)'
      );
      if (document.activeElement === backBtn || document.activeElement === mediaBtn) {
        if (actionBtn) {
          actionBtn.focus();
          this.sound.playMove();
        } else {
          this.scrollToSpecs();
        }
      } else {
        this.scrollToSpecs();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const backBtn = document.querySelector<HTMLElement>('.project-top-bar .back-button');
      const actionBtn = document.querySelector<HTMLElement>(
        '.access-action .access-button:not(:disabled), .access-action .hero-like-btn:not(:disabled)'
      );
      if (window.scrollY > 80) {
        this.scrollToHero();
        actionBtn?.focus({ preventScroll: true });
      } else {
        backBtn?.focus();
      }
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
