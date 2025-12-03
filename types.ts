export interface CharacterData {
  char: string;
  pinyin: string[];
  definition: string;
  radical: string;
  strokeCount: number;
  etymology: string;
  examples: {
    word: string;
    pinyin: string;
    meaning: string;
  }[];
  difficulty: 'Elementary' | 'Intermediate' | 'Advanced';
}

export enum WriteMode {
  ANIMATE = 'ANIMATE',
  QUIZ = 'QUIZ'
}

export interface QuizStats {
  mistakes: number;
  complete: boolean;
}