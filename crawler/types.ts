/**
 * Type definitions for the psychology test crawler
 */

export interface TestQuestion {
  text: string;
  type?: string;
  dimension?: string;
  reversed?: boolean;
  options?: TestOption[];
}

export interface TestOption {
  text: string;
  value: string | number;
}

export interface TestInfo {
  title: string;
  description: string;
  instructions?: string;
  coverImage?: string;
  category: string;
  psychologySchool?: string;
  timeToComplete?: number;
  difficulty?: string;
  tags?: string[];
}

export interface Spider {
  testId: string;
  testInfo: TestInfo;
  collect: () => Promise<TestQuestion[]>;
}