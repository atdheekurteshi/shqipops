export interface LessonContent {
  id: string;
  moduleId: string;
  title: { en: string; sq: string };
  /** Markdown. */
  content: { en: string; sq: string };
  labGoal: { en: string; sq: string };
  /** Markdown. */
  instructions: { en: string; sq: string };
  /** Plain text, shown as terminal output in both languages. */
  expectedOutput: string;
  commonErrors: { en: string[]; sq: string[] };
  validationChecklist: { en: string[]; sq: string[] };
  version: string;
}
