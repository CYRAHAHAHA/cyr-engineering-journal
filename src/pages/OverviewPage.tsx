import { CheatSheet } from './CheatSheet';
import { Markdown } from '../components/Markdown';
import { useState } from 'react';
import { displayDate } from '../lib/dates';
import type { OverviewContent, AssessmentSnapshot } from '../lib/overview';
function LessonReferences({ ids }: { ids: string[] }) {
  return <span className="overview-evidence">{ids.map((id) => 'Lesson ' + id).join(', ')}</span>;
}

function AssessmentTimeline({ history, selected, onSelect }: {
  history: AssessmentSnapshot[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  const assessment = history[selected];
  return (
    <div className="assessment-history" role="group" aria-label="Assessment history">
      <button type="button" aria-label="Older assessment" aria-disabled={selected === history.length - 1}
        onClick={() => onSelect(Math.min(history.length - 1, selected + 1))}><span className="assessment-chevron previous" aria-hidden="true" /></button>
      <input type="range" min={1} max={history.length} step={1} value={history.length - selected}
        aria-label="Assessment timeline"
        aria-valuetext={`${assessment.title}, ${displayDate(assessment.evaluatedThrough ?? assessment.date, true)}`}
        onChange={(event) => onSelect(history.length - event.currentTarget.valueAsNumber)} />
      <span className="assessment-page-number" aria-live="polite">{history.length - selected} / {history.length}</span>
      <button type="button" aria-label="Newer assessment" aria-disabled={selected === 0}
        onClick={() => onSelect(Math.max(0, selected - 1))}><span className="assessment-chevron" aria-hidden="true" /></button>
    </div>
  );
}

function AssessmentHistory({ assessment }: { assessment?: AssessmentSnapshot }) {
  if (!assessment) return <p className="overview-empty">No cumulative assessment has been published yet.</p>;
  return <>
    <header className="assessment-heading">
      <span className="overview-label">Learning assessment</span>
      <h2>{assessment.title}</h2>
      <p className="assessment-date">
        {assessment.assessmentType === 'retrospective' && 'Retrospective · '}
        {assessment.revision > 0 && `Revision ${String(assessment.revision).padStart(3, '0')} · `}
        Written {displayDate(assessment.date, true)}
      </p>
      {assessment.evaluatedThrough && <p className="assessment-date">Evaluated through {displayDate(assessment.evaluatedThrough, true)}</p>}
      <p className="assessment-date">Based on {assessment.basedOn.toLowerCase()}</p>
      {!!assessment.coveredLessonIds?.length && <p className="assessment-date"><LessonReferences ids={assessment.coveredLessonIds} /></p>}
    </header>
    <div className="assessment-prose"><Markdown>{assessment.assessment}</Markdown></div>
    <div className="assessment-focus"><span>Assessment focus</span><Markdown>{assessment.focus}</Markdown></div>
    <div className="assessment-columns">
      <section><h3>Recurring strengths</h3><ul>{assessment.strengths.map((item) => <li key={item}><Markdown>{item}</Markdown></li>)}</ul></section>
      <section><h3>Areas for development</h3><ul>{assessment.developmentAreas.map((item) => <li key={item}><Markdown>{item}</Markdown></li>)}</ul></section>
    </div>
    {!!assessment.changesSincePrevious?.length && <section className="overview-subsection">
      <h3>Changes since the previous assessment</h3>
      <ul>{assessment.changesSincePrevious.map((item, index) => <li key={index}><Markdown>{item}</Markdown></li>)}</ul>
    </section>}
    {!!assessment.remainingUncertainties?.length && <section className="overview-subsection">
      <h3>Remaining uncertainties</h3>
      <ul>{assessment.remainingUncertainties.map((item, index) => <li key={index}><Markdown>{item}</Markdown></li>)}</ul>
    </section>}
    {!!assessment.evidenceReferences?.length && <section className="overview-subsection">
      <h3>Evidence</h3>
      <ul>{assessment.evidenceReferences.map((item, index) => <li key={index}><LessonReferences ids={[item.lessonId]} /><Markdown>{item.description}</Markdown></li>)}</ul>
    </section>}

  </>;
}

function KnowledgeLandscape({ data }: { data: OverviewContent }) {
  const [selectedId, setSelectedId] = useState(data.knowledgeNodes[0]?.id ?? '');
  const selected = data.knowledgeNodes.find(({ id }) => id === selectedId);
  const connections = data.knowledgeEdges.filter(({ from, to }) => from === selectedId || to === selectedId)
    .map((edge) => ({ ...edge, node: data.knowledgeNodes.find(({ id }) => id === (edge.from === selectedId ? edge.to : edge.from)) }))
    .filter((edge) => edge.node);
  return <>
    <header className="overview-side-heading"><span className="overview-label">Knowledge map</span><h2>How your knowledge connects</h2><p>Explored topics, not a mastery score.</p></header>
    {data.knowledgeNodes.length > 0 ? <>
      <div className="knowledge-map" role="group" aria-label="Select a topic to explore its connections">
        {data.knowledgeNodes.map((node) => <button type="button" key={node.id} aria-pressed={selectedId === node.id}
          onClick={() => setSelectedId(node.id)}>{node.label}</button>)}
      </div>
      {selected && <section className="knowledge-connections" aria-live="polite">
        <h3>{selected.label}</h3>
        <p><LessonReferences ids={selected.lessonIds} /></p>
        {connections.length ? <ul>{connections.map(({ label, node }) => <li key={node!.id}><span>{label}</span><button type="button" onClick={() => setSelectedId(node!.id)}>{node!.label} →</button></li>)}</ul> : <p>Start with this topic and explore its neighbouring ideas.</p>}
      </section>}
    </> : <p className="overview-empty">Knowledge connections will appear here as they are documented.</p>}
    {data.derivedDiscoveries.length > 0 && <section className="overview-subsection discoveries"><h3>Independently derived discoveries</h3>
      {data.derivedDiscoveries.map((item) => <article className="discovery-row" key={item.discovery}>
        <strong>{item.discovery}</strong><span>{item.concept}</span><LessonReferences ids={item.lessonIds} />
      </article>)}
    </section>}
    {data.outstandingQuestions.length > 0 && <section className="overview-subsection"><h3>Outstanding questions</h3>
      {data.outstandingQuestions.map((item) => <article className="question-row" key={item.title}>
        <strong>{item.title}</strong><Markdown>{item.question}</Markdown><LessonReferences ids={[item.lessonId]} />
      </article>)}
    </section>}
    {data.futureDirections.length > 0 && <section className="overview-subsection"><h3>Next direction</h3><ul>{data.futureDirections.map((item) => <li key={item}><Markdown>{item}</Markdown></li>)}</ul></section>}
  </>;
}

export function OverviewPage({ data }: { data: OverviewContent }) {
  const [selected, setSelected] = useState(0);
  const history = data.assessmentHistory;
  const hasTimeline = history.length > 1;
  return <>
    <div className={hasTimeline ? 'assessment-panel has-timeline' : 'assessment-panel'}>
      {hasTimeline && <AssessmentTimeline history={history} selected={selected} onSelect={setSelected} />}
      <section className="journal-reading overview-column overview-assessment" aria-label="Cumulative assessment">
        {import.meta.env.DEV && data.latestAssessment && <p className="overview-fixture-label">Sample data</p>}
        <AssessmentHistory assessment={history[selected]} />
        {data.reasoningPatterns.length > 0 && <section className="overview-patterns">
          <h3>Patterns in your reasoning</h3>
          {data.reasoningPatterns.map((pattern) => <article className="reasoning-pattern" key={pattern.id}>
            <h4>{pattern.title}</h4><Markdown>{pattern.description}</Markdown><div className="pattern-evidence"><Markdown>{pattern.evidence}</Markdown><LessonReferences ids={pattern.lessonIds} /></div>
          </article>)}
        </section>}
      </section>
    </div>
    <section className="journal-reading overview-column overview-knowledge" aria-label="Knowledge landscape">
      <CheatSheet />
      <KnowledgeLandscape data={data} />
    </section>
  </>;
}
