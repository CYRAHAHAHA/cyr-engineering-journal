import productionLedger from '../../content/ledger.json';
import fixtureLedger from '../../content/fixtures/ledger.json';

export const timezone = 'Asia/Singapore';
export const preview = import.meta.env.DEV;

export const statusLabels = {
  in_progress: 'In progress',
  completed: 'Completed',
  skipped: 'Skipped',
} as const;

export const completenessLabels = {
  complete: 'Complete transcript',
  partial: 'Partial transcript',
  summary_only: 'Summary only',
} as const;

export const provenanceLabels = {
  verbatim: 'Original message',
  historical_summary: 'Historical summary',
  reconstructed_explanation: 'Reconstructed explanation',
} as const;

export const messageLabels = {
  opening_question: 'Opening question',
  answer: 'Answer',
  follow_up: 'Follow-up',
  hint: 'Hint',
  clarification: 'Clarification',
  explanation: 'Explanation',
  discussion: 'Discussion',
} as const;

export const outcomeLabels = {
  independentlyRecalled: 'Independently recalled knowledge',
  independentlyDerived: 'Independently derived insights',
  promptAssisted: 'Prompt-assisted discoveries',
  explicitlyTaught: 'Explicitly taught concepts',
  misconceptionsAddressed: 'Misconceptions addressed',
  unexaminedAbstractions: 'Unexamined abstractions',
  introducedNotVerified: 'Introduced but unverified',
  outstandingQuestions: 'Outstanding questions',
} as const;

export const traitLabels = {
  mentalModels: 'Mental models',
  debugging: 'Debugging',
  systemsReasoning: 'Systems reasoning',
  technicalCommunication: 'Technical communication',
  tradeoffAnalysis: 'Trade-off analysis',
  applyingConcepts: 'Applying concepts',
} as const;

export const assessmentLevels = [
  { id: 'introduced', label: 'Introduced' },
  { id: 'guided', label: 'With guidance' },
  { id: 'independent', label: 'Independent' },
  { id: 'transfer', label: 'Transfers to new problems' },
] as const;

export type TraitAssessments = Partial<Record<keyof typeof traitLabels, {
  level: (typeof assessmentLevels)[number]['id'];
  evidence: string;
}>>;

type LessonStatus = keyof typeof statusLabels;

interface DiagramDetails {
  id: string;
  title: string;
  description: string;
  provenance: 'original' | 'reconstructed';
}

export type EducationalDiagram = DiagramDetails & (
  | { type: 'mermaid'; source: string }
  | { type: 'svg' | 'image'; src: string }
);

export interface Message {
  id: string;
  date: string | null;
  role: 'tutor' | 'student';
  kind: keyof typeof messageLabels;
  format: 'markdown';
  content: string;
  provenance: keyof typeof provenanceLabels;
  diagrams?: EducationalDiagram[];
  diagram?: {
    title: string;
    description: string;
    textRepresentation?: string;
  };
}

export interface LearningSession {
  id: string;
  date: string;
  label?: string;
}

export interface Lesson {
  schemaVersion: 1;
  id: string;
  title: string;
  status: LessonStatus;
  startedAt: string | null;
  completedAt: string | null;
  activityDates: string[];
  timezone: typeof timezone;
  topics: string[];
  relatedLessonIds: string[];
  summary: string;
  transcriptCompleteness: keyof typeof completenessLabels;
  transcriptNotes?: string;
  messages: Message[];
  learningOutcomes: Record<keyof typeof outcomeLabels, string[]>;
  performanceReport: string;
  sessions?: LearningSession[];
  traitAssessments?: TraitAssessments;
  dailyAssessments?: Record<string, {
    learned: string;
    strengths: string;
    practice: string;
    teacherNote: string;
    traits?: TraitAssessments;
  }>;
}

interface LedgerOverview {
  journeyStartedAt?: string;
  currentPendingLesson: { title: string } | null;
  crossTopicConnections: { topics: string[]; description: string }[];
  independentlyDemonstratedKnowledge?: string[];
  conceptsIntroducedNotVerified?: string[];
  outstandingQuestions?: string[];
  futureLearningTopics?: string[];
}

const lessonFiles = preview
  ? import.meta.glob<Lesson>('../../content/fixtures/lessons/*.json', { eager: true, import: 'default' })
  : import.meta.glob<Lesson>('../../content/lessons/*.json', { eager: true, import: 'default' });

export const lessons = Object.values(lessonFiles).sort((a, b) => {
  const byStart = (b.startedAt ?? '').localeCompare(a.startedAt ?? '');
  return byStart || Number(b.id) - Number(a.id) || b.id.localeCompare(a.id);
});

export const ledger: LedgerOverview = preview ? fixtureLedger : productionLedger;

export interface DayEntry {
  lesson: Lesson;
  session: LearningSession;
}

export const activityByDate = new Map<string, DayEntry[]>();
for (const lesson of lessons) {
  for (const date of lesson.activityDates) {
    const sessions = lesson.sessions?.filter((session) => session.date === date);
    const entries = sessions?.length ? sessions : [{ id: date, date }];
    const existing = activityByDate.get(date) ?? [];
    activityByDate.set(date, [...existing, ...entries.map((session) => ({ lesson, session }))]);
  }
}
