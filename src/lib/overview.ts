import productionOverview from '../../content/overview.json';
import fixtureOverview from '../../content/fixtures/overview.json';

export interface AssessmentSnapshot {
  revision: number;
  date: string;
  basedOn: string;
  assessmentType?: 'contemporaneous' | 'retrospective';
  evaluatedThrough?: string;
  coveredLessonIds?: string[];
  evidenceReferences?: { lessonId: string; description: string }[];
  changesSincePrevious?: string[];
  remainingUncertainties?: string[];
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

function normalizeAssessment(snapshot: AssessmentSnapshot): AssessmentSnapshot {
  if (snapshot.assessmentType || snapshot.evaluatedThrough) return snapshot;
  const writtenDate = snapshot.basedOn.match(/^Retrospective assessment through lesson \d+; written (\d{4}-\d{2}-\d{2})\b/i)?.[1];
  return writtenDate ? {
    ...snapshot,
    assessmentType: 'retrospective',
    evaluatedThrough: snapshot.date,
    date: writtenDate,
  } : snapshot;
}

export const overviewContent: OverviewContent = {
  ...source,
  assessmentHistory: Array.from(uniqueSnapshots.values(), normalizeAssessment).sort((a, b) => (b.evaluatedThrough ?? b.date).localeCompare(a.evaluatedThrough ?? a.date)
    || b.date.localeCompare(a.date) || b.revision - a.revision),
};
