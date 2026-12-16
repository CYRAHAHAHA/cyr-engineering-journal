import productionOverview from '../../content/overview.json';
import fixtureOverview from '../../content/fixtures/overview.json';

export interface AssessmentSnapshot {
  revision: number;
  date: string;
  basedOn: string;
  title: string;
  assessment: string;
  strengths: string[];
  developmentAreas: string[];
  focus: string;
}

export interface LearningMilestone {
  lessonId: string;
  date: string;
  title: string;
  description: string;
}

export interface ReasoningPattern {
  id: string;
  title: string;
  description: string;
  evidence: string;
  lessonIds: string[];
}

export interface OverviewContent {
  schemaVersion: 1;
  completedLessonCount: number | null;
  linkedLessonTitles: Record<string, string>;
  latestAssessment: AssessmentSnapshot | null;
  milestones: LearningMilestone[];
  reasoningPatterns: ReasoningPattern[];
  knowledgeNodes: { id: string; label: string; lessonIds: string[] }[];
  knowledgeEdges: { from: string; to: string; label: string }[];
  derivedDiscoveries: { discovery: string; concept: string; lessonIds: string[] }[];
  outstandingQuestions: { title: string; question: string; lessonId: string }[];
  futureDirections: string[];
  assessmentHistory: AssessmentSnapshot[];
}

const preview = import.meta.env.DEV;
const source = (preview ? fixtureOverview : productionOverview) as Omit<OverviewContent, 'assessmentHistory'>;
const historyFiles = preview
  ? import.meta.glob<AssessmentSnapshot>('../../content/fixtures/assessments/*.json', { eager: true, import: 'default' })
  : import.meta.glob<AssessmentSnapshot>('../../content/assessments/*.json', { eager: true, import: 'default' });
const snapshots = [...Object.values(historyFiles), ...(source.latestAssessment ? [source.latestAssessment] : [])];
const uniqueSnapshots = new Map(snapshots.map((snapshot) => [`${snapshot.revision}/${snapshot.date}`, snapshot]));

export const overviewContent: OverviewContent = {
  ...source,
  assessmentHistory: Array.from(uniqueSnapshots.values()).sort((a, b) => b.date.localeCompare(a.date)),
};
export const overviewIsFixture = preview;
