
export interface Thought {
  id: string;
  text: string;
  x: number;
  y: number;
  velocity: { x: number; y: number };
  opacity: number;
}

export enum ExperienceMode {
  HOME = 'HOME',
  BREATHE = 'BREATHE',
  WATCHER = 'WATCHER',
  TEACHINGS = 'TEACHINGS',
  GUIDE = 'GUIDE'
}

export interface Teaching {
  title: string;
  subtitle: string;
  content: string;
  quote: string;
}
