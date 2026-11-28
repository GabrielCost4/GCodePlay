import { ConsoleApp, ContactLink, Experience, PortfolioProject, Profile, Technology } from '../models/content';

export const profile: Profile = {
  name: '[Seu nome]',
  role: '[Sua atuação profissional]',
  summary: 'Este espaço está pronto para a sua história. Edite o perfil para apresentar quem você é e o que gosta de construir.',
  specialties: [],
  journey: '[Conte sua trajetória como desenvolvedor.]',
  goals: '[Adicione seus objetivos profissionais.]',
  avatar: '/images/profile/visitor.svg',
};

export const projects: PortfolioProject[] = [
  {
    id: 'vetra-ai',
    slug: 'vetra-ai',
    title: 'Vetra.AI',
    shortDescription: 'Cadastre rostos e identifique pessoas a partir de uma foto ou da câmera.',
    description: 'Aplicação de cadastro e reconhecimento facial utilizando modelos de IA baseados em deep learning e banco de dados vetorial.',
    objective: 'Permitir o cadastro de rostos e a identificação de pessoas pela câmera ou envio de foto, comparando embeddings faciais em banco vetorial.',
    coverImage: '/images/projects/vetra-cover.png',
    backgroundImage: '/images/projects/vetra-logo.png',
    backgroundPosition: 'center 35px',
    screenshots: [],
    technologies: ['Python', 'Angular', 'TypeScript', 'PostgreSQL', 'Docker'],
    features: [
      'Criação de conta e login com autenticação JWT e hash de senha com bcrypt.',
      'Cadastro facial com nome e imagem isolado por conta autenticada.',
      'Reconhecimento facial a partir de arquivo ou captura direta pela câmera.',
      'Resultado com nome, identificador, distância e índice de similaridade retornados pela API.',
      'Listagem e gerenciamento de pessoas cadastradas com temas claro e escuro.',
    ],
    status: 'completed',
    trophyTitle: 'Visão Computacional desbloqueada!',
    githubUrl: 'https://github.com/GabrielCost4/Vetra.AI',
    liveUrl: 'https://vetra-aii.vercel.app',
    videoUrl: '/videos/vetra-demo.mp4',
    featured: true,
    order: 1,
  },
  {
    id: 'pudd',
    slug: 'pudd',
    title: 'Pudd',
    shortDescription: 'Um espaço para compartilhar ideias, mostrar o que você cria e aprender em comunidade.',
    description: 'Plataforma de comunidade em que você pode criar um perfil, publicar textos e imagens, curtir, comentar e conhecer o que outras pessoas estão construindo.',
    objective: 'Aplicar arquitetura limpa, segurança (JWT, BCrypt, validação e rate limit), experiência de uso responsiva e entrega contínua em produção.',
    coverImage: '/images/projects/pudd-logo.png',
    backgroundImage: '/images/backgrounds/pudd-eyes.png',
    backgroundPosition: 'center -35px',
    screenshots: [],
    technologies: [
      'Angular 21',
      'TypeScript',
      'C#',
      '.NET 10',
      'PostgreSQL',
      'Supabase Storage',
      'Docker',
    ],
    features: [
      'Criação de perfil, autenticação JWT com claims, hash de senha com BCrypt e recuperação por e-mail via Resend.',
      'Publicação de textos e imagens (Supabase Storage com URLs assinadas), curtidas, comentários e busca de perfis.',
      'Backend estruturado em Clean Architecture (Domain, Application, Infrastructure e API) com FluentValidation.',
      'Interface responsiva para desktop e celular com temas claro e escuro, notificações e canal de sugestões/bugs.',
      'Pipelines CI/CD no GitHub Actions com testes automatizados (xUnit, Vitest e Playwright) e deploy na Vercel.',
    ],
    status: 'evolution',
    trophyTitle: 'Sua nova rede social favorita!',
    githubUrl: 'https://github.com/GabrielCost4/Pudd',
    liveUrl: 'https://pudd.vercel.app',
    videoUrl: '/videos/pudd-demo.mp4',
    featured: true,
    order: 2,
  },
];

export const experience: Experience[] = [];
export const education: { institution: string; course: string; period: string }[] = [];
export const contacts: ContactLink[] = [];

export const technologies: Technology[] = Object.entries({
  Frontend: ['Angular', 'TypeScript', 'JavaScript', 'HTML', 'CSS / SCSS'],
  Backend: ['C#', '.NET', 'ASP.NET Core', 'Entity Framework Core'],
  'Banco de dados': ['PostgreSQL', 'SQL Server', 'Oracle'],
  'DevOps e ferramentas': ['Docker', 'Git', 'GitHub', 'CI/CD'],
}).flatMap(([category, names]) =>
  names.map(name => ({ name, category, icon: name.slice(0, 2) }))
);

/**
 * Aplicativos do sistema com ícones vetoriais independentes (SVG limpo, padrão console PS4).
 * Sem emojis e sem caracteres de teclado.
 */
export const mediaApps: ConsoleApp[] = [
  {
    id: 'about',
    title: 'Sobre mim',
    eyebrow: 'PERFIL DO DESENVOLVEDOR',
    description: 'Por trás de cada projeto, uma história e objetivos.',
    route: '/about',
    iconName: 'aboutUser',
    theme: 'about',
    backgroundImage: '',
  },
  {
    id: 'technologies',
    title: 'Minhas tecnologias',
    eyebrow: 'BIBLIOTECA DE TECNOLOGIAS',
    description: 'Linguagens, frameworks e ferramentas que domino.',
    route: '/technologies',
    iconName: 'codeTerminal',
    theme: 'tech',
    backgroundImage: '',
  },
  {
    id: 'experience',
    title: 'Experiência profissional',
    eyebrow: 'MINHA TRAJETÓRIA',
    description: 'Experiências, projetos corporativos e desafios.',
    route: '/experience',
    iconName: 'briefcase',
    theme: 'experience',
    backgroundImage: '',
  },
  {
    id: 'education',
    title: 'Formação',
    eyebrow: 'FORMAÇÃO E CERTIFICAÇÕES',
    description: 'Graduação, cursos e aprendizado contínuo.',
    route: '/education',
    iconName: 'graduation',
    theme: 'education',
    backgroundImage: '',
  },
  {
    id: 'contact',
    title: 'Contato',
    eyebrow: 'VAMOS CONVERSAR',
    description: 'Canais para mensagem, redes sociais e novas conexões.',
    route: '/contact',
    iconName: 'contactMail',
    theme: 'contact',
    backgroundImage: '',
  },
  {
    id: 'resume',
    title: 'Currículo',
    eyebrow: 'CURRÍCULO EM PDF',
    description: 'Download e visualização do currículo profissional.',
    route: '/resume',
    iconName: 'fileDocument',
    theme: 'resume',
    backgroundImage: '',
  },
];

export const projectApps: ConsoleApp[] = projects
  .slice()
  .sort((a, b) => a.order - b.order)
  .map(p => ({
    id: p.id,
    title: p.title,
    description: p.shortDescription,
    eyebrow: 'PROJETO EM DESTAQUE',
    route: '/projects/' + p.slug,
    iconName: 'folder',
    theme: p.id,
    coverImage: p.coverImage,
    backgroundImage: p.backgroundImage,
    backgroundPosition: p.backgroundPosition,
    isProject: true,
    technologies: p.technologies,
  }));

export function safeUrl(url: string): boolean {
  try {
    return ['https:', 'mailto:'].includes(new URL(url, location.origin).protocol) && !url.startsWith('//');
  } catch {
    return false;
  }
}
