export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  objective?: string;
  coverImage: string;
  backgroundImage: string;
  backgroundPosition?: string;
  screenshots: string[];
  technologies: string[];
  features: string[];
  status: 'development' | 'evolution' | 'completed' | 'archived' | null;
  trophyTitle?: string;
  githubUrl?: string;
  liveUrl?: string;
  videoUrl?: string;
  featured: boolean;
  order: number;
}

export interface Profile {
  name: string;
  role: string;
  summary: string;
  specialties: string[];
  journey: string;
  goals: string;
  avatar: string;
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  location?: string;
  current?: boolean;
  logo?: string;
  responsibilities: string[];
  technologies: string[];
  results?: string;
}

export interface Education {
  institution: string;
  course: string;
  period: string;
  current?: boolean;
  logo?: string;
  monogram: string;
  logoColor?: string;
  summary: string;
  highlights: string[];
  skillsTitle?: string;
  skills: string[];
}

export type TechnologyContact = 'Trabalho' | 'Projetos' | 'Ambos';

export interface Technology {
  name: string;
  icon: string;
  iconUrl?: string;
  category: string;
  filterCategories?: string[];
  usage: string;
  contact: TechnologyContact;
  description?: string;
}

export interface ContactLink {
  label: string;
  icon: string;
  url: string;
  enabled: boolean;
}

export interface ConsoleApp {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  route: string;
  iconName: string; // Nome do ícone vetorial independente (sem símbolos de teclado ou emojis)
  symbol?: string;
  theme: string;
  coverImage?: string;
  backgroundImage?: string;
  backgroundPosition?: string;
  isProject?: boolean;
  technologies?: string[];
}

export type ConsoleTab = 'games' | 'media';
export type Ps4Theme = 'flow-blue' | 'midnight';
export type FocusArea = 'function' | 'content' | 'overview';
export interface NavigationState { tab: ConsoleTab; selectedId: string; }
