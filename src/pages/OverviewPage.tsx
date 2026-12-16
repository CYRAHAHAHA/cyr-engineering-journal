import { useState, type CSSProperties } from 'react';
import { displayDate } from '../lib/dates';
import type { OverviewContent, AssessmentSnapshot } from '../lib/overview';
import type { Lesson } from '../lib/content';

function lessonLink(id: string, lessons: Lesson[], knownTitles: Record<string, string>) {
  const lesson = lessons.find((candidate) => candidate.id === id);
  return lesson && knownTitles[id] === lesson.title ? `#/lessons/${encodeURIComponent(id)}` : undefined;
}

function EvidenceLinks({ ids, lessons, knownTitles }: { ids: string[]; lessons: Lesson[]; knownTitles: Record<string, string> }) {
  return <span className="overview-evidence">{ids.map((id, index) => {
    const href = lessonLink(id, lessons, knownTitles);
    return <span key={id}>{index > 0 && ', '}{href ? <a href={href}>Lesson {id}</a> : `Lesson ${id}`}</span>;
  })}</span>;
}

export function LearningLog({ data, lessons }: { data: OverviewContent; lessons: Lesson[] }) {
  return <>
    <header className="overview-log-heading">
      <p className="overview-eyebrow">Portfolio</p>
      <h2>Cumulative learning log</h2>
    </header>
    <nav className="overview-milestones" aria-label="Cumulative learning milestones">
      {data.milestones.map((milestone) => {
        const href = lessonLink(milestone.lessonId, lessons, data.linkedLessonTitles);
        return <article className="overview-milestone" key={milestone.lessonId}>
          <div className="overview-milestone-meta"><span>Lesson {milestone.lessonId}</span><time dateTime={milestone.date}>{displayDate(milestone.date, true)}</time></div>
          <h3>{href ? <a href={href}>{milestone.title}</a> : milestone.title}</h3>
          <p>{milestone.description}</p>
        </article>;
      })}
    </nav>
  </>;
}

function AssessmentHistory({ history }: { history: AssessmentSnapshot[] }) {
  const [selected, setSelected] = useState(0);
  if (!history.length) return <p className="overview-empty">No cumulative assessment has been published yet.</p>;
  const assessment = history[selected];
  return <>
    <header className="assessment-heading">
      <p className="overview-eyebrow">Cumulative student assessment · Revision {String(assessment.revision).padStart(3, '0')}</p>
      <h2>{assessment.title}</h2>
      <p className="assessment-date">{displayDate(assessment.date, true)} · Based on {assessment.basedOn.toLowerCase()}</p>
    </header>
    {history.length > 1 && <div className="assessment-history">
      <label htmlFor="assessment-history">Assessment history · {selected + 1} of {history.length}</label>
      <input id="assessment-history" type="range" min="0" max={history.length - 1} step="1" value={selected}
        aria-valuetext={`Revision ${String(assessment.revision).padStart(3, '0')}, ${displayDate(assessment.date, true)}`}
        onChange={(event) => setSelected(Number(event.target.value))} />
      <div><span>Latest</span><span>Earlier</span></div>
    </div>}
    <div className="assessment-prose">{assessment.assessment.split(/\n\s*\n/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    <div className="assessment-focus"><span>Assessment focus</span><p>{assessment.focus}</p></div>
    <div className="assessment-columns">
      <section><h3>Recurring strengths</h3><ul>{assessment.strengths.map((item) => <li key={item}>{item}</li>)}</ul></section>
      <section><h3>Areas for development</h3><ul>{assessment.developmentAreas.map((item) => <li key={item}>{item}</li>)}</ul></section>
    </div>
  </>;
}

function KnowledgeLandscape({ data, lessons }: { data: OverviewContent; lessons: Lesson[] }) {
  const [selectedId, setSelectedId] = useState(data.knowledgeNodes[0]?.id ?? '');
  const selected = data.knowledgeNodes.find(({ id }) => id === selectedId);
  const connections = data.knowledgeEdges.filter(({ from, to }) => from === selectedId || to === selectedId)
    .map((edge) => ({ ...edge, node: data.knowledgeNodes.find(({ id }) => id === (edge.from === selectedId ? edge.to : edge.from)) }))
    .filter((edge) => edge.node);
  return <>
    <header className="overview-side-heading"><p className="overview-eyebrow">Knowledge landscape</p><h2>How your knowledge connects</h2><p>Explored topics, not a mastery score.</p></header>
    {data.knowledgeNodes.length > 0 ? <>
      <div className="knowledge-map" role="group" aria-label="Select a topic to explore its connections">
        {data.knowledgeNodes.map((node, index) => <button type="button" key={node.id} aria-pressed={selectedId === node.id}
          style={{ '--node-index': index } as CSSProperties} onClick={() => setSelectedId(node.id)}>{node.label}</button>)}
      </div>
      {selected && <section className="knowledge-connections" aria-live="polite">
        <h3>{selected.label}</h3>
        <p><EvidenceLinks ids={selected.lessonIds} lessons={lessons} knownTitles={data.linkedLessonTitles} /></p>
        {connections.length ? <ul>{connections.map(({ label, node }) => <li key={node!.id}><span>{label}</span>{node!.label}</li>)}</ul> : <p>Start with this topic and explore its neighbouring ideas.</p>}
      </section>}
    </> : <p className="overview-empty">Knowledge connections will appear here as they are documented.</p>}
    {data.derivedDiscoveries.length > 0 && <section className="overview-subsection"><h3>Independently derived discoveries</h3>
      {data.derivedDiscoveries.map((item) => <article className="discovery-row" key={item.discovery}>
        <strong>{item.discovery}</strong><span>{item.concept}</span><EvidenceLinks ids={item.lessonIds} lessons={lessons} knownTitles={data.linkedLessonTitles} />
      </article>)}
    </section>}
    {data.outstandingQuestions.length > 0 && <section className="overview-subsection"><h3>Outstanding questions</h3>
      {data.outstandingQuestions.map((item) => <article className="question-row" key={item.title}>
        <strong>{item.title}</strong><p>{item.question}</p><EvidenceLinks ids={[item.lessonId]} lessons={lessons} knownTitles={data.linkedLessonTitles} />
      </article>)}
    </section>}
    {data.futureDirections.length > 0 && <section className="overview-subsection"><h3>Next direction</h3><ul>{data.futureDirections.map((item) => <li key={item}>{item}</li>)}</ul></section>}
  </>;
}

export function OverviewPage({ data, lessons }: { data: OverviewContent; lessons: Lesson[] }) {
  return <>
    <section className="journal-reading overview-column overview-assessment" aria-label="Cumulative assessment">
      {data.latestAssessment && <p className="overview-fixture-label">{import.meta.env.DEV ? 'Sample data' : ''}</p>}
      <AssessmentHistory history={data.assessmentHistory} />
      {data.reasoningPatterns.length > 0 && <section className="overview-patterns">
        <h3>Patterns in your reasoning</h3>
        {data.reasoningPatterns.map((pattern) => <article className="reasoning-pattern" key={pattern.id}>
          <h4>{pattern.title}</h4><p>{pattern.description}</p><p className="pattern-evidence">Evidence · {pattern.evidence} · <EvidenceLinks ids={pattern.lessonIds} lessons={lessons} knownTitles={data.linkedLessonTitles} /></p>
        </article>)}
      </section>}
    </section>
    <section className="journal-reading overview-column overview-knowledge" aria-label="Knowledge landscape">
      <KnowledgeLandscape data={data} lessons={lessons} />
    </section>
  </>;
}
