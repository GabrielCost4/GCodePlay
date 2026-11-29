import { ConsoleApp, ContactLink, Education, Experience, PortfolioProject, Profile, Technology } from '../models/content';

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
  {
    id: 'ruaz',
    slug: 'ruaz',
    title: 'RUAZ',
    shortDescription: 'Plataforma de e-commerce pensada para performance, consistência de estoque e arquitetura limpa.',
    description: 'O RUAZ é um projeto que tem como produto um e-commerce funcional, rápido e eficaz. Serve para praticar testes unitários, RabbitMQ, Clean Architecture e separação de responsabilidades.',
    objective: 'Construir um e-commerce seguro e escalável com controle de concorrência em pedidos e estoque, utilizando RabbitMQ para processamento assíncrono em filas.',
    coverImage: '/images/projects/ruaz-logo.jpg',
    backgroundImage: '/images/projects/ruaz-logo.jpg',
    backgroundPosition: 'center center',
    screenshots: [],
    technologies: ['Angular', 'TypeScript', 'C#', '.NET', 'PostgreSQL', 'Docker', 'RabbitMQ'],
    features: [],
    status: 'development',
    trophyTitle: 'RUAZ desbloqueado!',
    githubUrl: 'https://github.com/GabrielCost4/RUAZ',
    featured: true,
    order: 3,
  },
];

export const experience: Experience[] = [
  {
    role: 'Desenvolvedor de Software',
    company: 'Zella Sistemas - YMS · Estágio',
    period: 'jun. de 2026 – o momento',
    location: 'Barra Bonita, SP · Presencial',
    current: true,
    logo: '/images/experience/zella-logo.jpg',
    responsibilities: [
      'Módulo de gestão documental com modelagem de banco e criptografia de arquivos (AES-256-GCM, Envelope Encryption e certificados X.509).',
      'Relatórios de estoque e indicadores com consultas SQL e integração entre back-end e front-end.',
      'Rotinas de importação e exportação em Excel com validações e tratamento de inconsistências.',
      'Evolução de agentes de IA com LLMs e modelos multimodais, integração com APIs externas e roteamento entre múltiplos agentes.',
    ],
    technologies: [
      'Angular',
      'TypeScript',
      'C#',
      'ASP.NET Core',
      'Entity Framework Core',
      'SQL Server',
      'Git',
      'Clean Architecture',
      'CQRS',
      'LLMs & IA Multimodal',
    ],
  },
];
export const education: Education[] = [
  {
    institution: 'UniCesumar',
    course: 'Bacharelado em Engenharia de Software',
    period: 'jan. 2026 – dez. 2030',
    current: true,
    logo: '/images/education/unicesumar-logo.jpg',
    monogram: 'UC',
    logoColor: '#0284c7',
    summary: 'Graduação voltada aos fundamentos do desenvolvimento de software e criação de soluções eficientes, organizadas e alinhadas ao negócio.',
    highlights: [
      'Lógica de programação e boas práticas de codificação',
      'Levantamento de requisitos e modelagem de sistemas',
      'Versionamento e fundamentos de arquitetura de software',
    ],
    skills: [
      'Protocolos de Rede (TCP/IP)',
      'Raciocínio Algorítmico',
      'Levantamento de Requisitos',
      'Ciclo de Vida de Software',
      'Modelagem de Sistemas',
    ],
  },
  {
    institution: 'Senai São Paulo',
    course: 'Análise e Desenvolvimento de Sistemas (ADS)',
    period: 'fev. 2024 – dez. 2025',
    current: false,
    logo: '/images/education/senai-logo.jpg',
    monogram: 'SENAI',
    logoColor: '#dc2626',
    summary: 'Formação voltada à programação e ao desenvolvimento prático de aplicações web e mobile.',
    highlights: [
      'Front-end: HTML5, CSS3, JavaScript, Bootstrap e React Native na construção de interfaces web e mobile',
      'Back-end: C#, ASP.NET MVC, APIs REST e SQL Server na organização de camadas, integração e persistência de dados',
    ],
    skills: [
      'C#',
      'ASP.NET MVC',
      'APIs REST',
      'SQL',
      'JavaScript',
      'React Native',
      'HTML5 & CSS3',
      'Bootstrap',
    ],
  },
];
export const contacts: ContactLink[] = [];

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

export const technologies: Technology[] = [
  // Backend & IA
  {
    name: 'Python',
    icon: 'Py',
    iconUrl: `${DEVICON}/python/python-original.svg`,
    category: 'Backend & IA',
    filterCategories: ['Backend & IA', 'Backend'],
    usage: 'Desenvolvimento de APIs REST com FastAPI e evolução de agentes de IA com modelos generativos e multimodais.',
    contact: 'Ambos',
  },
  // Backend
  {
    name: 'C#',
    icon: 'C#',
    iconUrl: `${DEVICON}/csharp/csharp-original.svg`,
    category: 'Backend',
    usage: 'Desenvolvimento de regras de negócio, APIs REST e serviços backend orientados a objetos.',
    contact: 'Ambos',
  },
  {
    name: '.NET',
    icon: '.N',
    iconUrl: '/images/technologies/dotnet.png',
    category: 'Backend',
    usage: 'Plataforma principal para desenvolvimento e execução de sistemas backend escaláveis.',
    contact: 'Ambos',
  },
  {
    name: 'ASP.NET Core',
    icon: 'AS',
    iconUrl: '/images/technologies/dotnetcore.png',
    category: 'Backend',
    usage: 'Criação de APIs Web, autenticação JWT, middlewares e backend em Clean Architecture.',
    contact: 'Ambos',
  },
  {
    name: 'Entity Framework Core',
    icon: 'EF',
    iconUrl: `${DEVICON}/entityframeworkcore/entityframeworkcore-original.svg`,
    category: 'Backend',
    usage: 'Mapeamento objeto-relacional (ORM), consultas LINQ e controle de migrations.',
    contact: 'Ambos',
  },
  // DevOps e ferramentas
  {
    name: 'Docker',
    icon: 'DK',
    iconUrl: `${DEVICON}/docker/docker-original.svg`,
    category: 'DevOps e ferramentas',
    usage: 'Criação de imagens Docker, controle de containers e padronização de ambientes de desenvolvimento e produção.',
    contact: 'Projetos',
  },
  {
    name: 'Git',
    icon: 'GT',
    iconUrl: `${DEVICON}/git/git-original.svg`,
    category: 'DevOps e ferramentas',
    usage: 'Controle de versão, gerenciamento de branches e histórico organizado de entregas.',
    contact: 'Ambos',
  },
  {
    name: 'GitHub',
    icon: 'GH',
    iconUrl: `${DEVICON}/github/github-original.svg`,
    category: 'DevOps e ferramentas',
    usage: 'Hospedagem de repositórios, code review, issues e colaboração em projetos.',
    contact: 'Ambos',
  },
  {
    name: 'CI/CD',
    icon: 'CI',
    iconUrl: `${DEVICON}/githubactions/githubactions-original.svg`,
    category: 'DevOps e ferramentas',
    usage: 'Automação de builds, testes automatizados e deploy contínuo via pipelines.',
    contact: 'Projetos',
  },
  // Arquitetura
  {
    name: 'CQRS',
    icon: 'CQ',
    iconUrl: '/images/technologies/cqrs.png',
    category: 'Arquitetura',
    usage: 'Separação entre comandos de escrita e consultas de leitura para código mais limpo, escalável e organizado.',
    contact: 'Trabalho',
  },
  {
    name: 'Clean Architecture',
    icon: 'CA',
    iconUrl: '/images/technologies/clean-architecture.png',
    category: 'Arquitetura',
    usage: 'Estruturação de sistemas em camadas desacopladas (Domain, Application, Infrastructure e API) com alta testabilidade.',
    contact: 'Ambos',
  },
  // Banco de dados
  {
    name: 'PostgreSQL',
    icon: 'PG',
    iconUrl: `${DEVICON}/postgresql/postgresql-original.svg`,
    category: 'Banco de dados',
    usage: 'Modelagem relacional, persistência de dados e consultas otimizadas em aplicações web.',
    contact: 'Projetos',
  },
  {
    name: 'SQL Server',
    icon: 'SQ',
    iconUrl: `${DEVICON}/microsoftsqlserver/microsoftsqlserver-original.svg`,
    category: 'Banco de dados',
    usage: 'Consultas SQL, procedures, modelagem e manutenção de bases de dados corporativas.',
    contact: 'Trabalho',
  },
  // Frontend
  {
    name: 'Angular',
    icon: 'Ng',
    iconUrl: `${DEVICON}/angularjs/angularjs-original.svg`,
    category: 'Frontend',
    usage: 'Construção de aplicações web SPA modulares, reativas e responsivas com componentes standalone.',
    contact: 'Ambos',
  },
  {
    name: 'TypeScript',
    icon: 'TS',
    iconUrl: `${DEVICON}/typescript/typescript-original.svg`,
    category: 'Frontend',
    usage: 'Aliado do Angular na criação de código frontend robusto, tipado e com alta previsibilidade de erros.',
    contact: 'Ambos',
  },
  {
    name: 'JavaScript',
    icon: 'JS',
    iconUrl: `${DEVICON}/javascript/javascript-original.svg`,
    category: 'Frontend',
    usage: 'Lógica de interface, interatividade no navegador e scripts de automação.',
    contact: 'Ambos',
  },
];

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
