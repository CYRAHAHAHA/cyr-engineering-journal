import { assessmentLevels, traitLabels, type TraitAssessments } from '../lib/content';

const traits = Object.keys(traitLabels) as (keyof typeof traitLabels)[];
const axisLabels = ['Mental models', 'Debugging', 'Systems', 'Communication', 'Trade-offs', 'Application'];
const step = (2 * Math.PI) / traits.length;

function chartPoint(axis: number, fraction: number) {
  const angle = axis * step - Math.PI / 2;
  return {
    x: 50 + 44 * fraction * Math.cos(angle),
    y: 50 + 44 * fraction * Math.sin(angle),
  };
}

function polygon(points: { x: number; y: number }[]) {
  return 'polygon(' + points.map(({ x, y }) => x + '% ' + y + '%').join(',') + ')';
}

export function TraitsChart({ assessments }: { assessments: TraitAssessments }) {
  const observations = traits.map((trait, axis) => {
    const assessment = assessments[trait];
    const level = assessment && assessmentLevels.findIndex(({ id }) => id === assessment.level);
    return typeof level === 'number' && level >= 0
      ? { trait, assessment, level, point: chartPoint(axis, (level + 1) / assessmentLevels.length) }
      : { trait };
  });
  const points = observations.flatMap(({ point }) => point ? [point] : []);

  return (
    <div className="traits-chart">
      <div className="radar-layout" aria-hidden="true">
        {axisLabels.map((label, axis) => <span className={'radar-label radar-label-' + axis} key={label}>{label}</span>)}
        <div className="radar-figure">
          {[...assessmentLevels].reverse().map(({ id }, index) => {
            const radius = (assessmentLevels.length - index) / assessmentLevels.length;
            return (
              <div className="radar-ring" key={id} style={{ clipPath: polygon(traits.map((_, axis) => chartPoint(axis, radius))) }}>
                <div style={{ clipPath: polygon(traits.map((_, axis) => chartPoint(axis, radius - 0.012))) }} />
              </div>
            );
          })}
          {traits.map((trait, axis) => <span className="radar-axis" key={trait} style={{ transform: 'rotate(' + (axis * 60 - 90) + 'deg)' }} />)}
          {points.length === traits.length && <div className="radar-shape" style={{ clipPath: polygon(points) }} />}
          {observations.map(({ trait, point }) => point && <span className="radar-point" key={trait} style={{ left: point.x + '%', top: point.y + '%' }} />)}
        </div>
      </div>
      <dl className="trait-list">
        {observations.map(({ trait, assessment, level }) => (
          <div key={trait}>
            <dt>{traitLabels[trait]}</dt>
            <dd>{typeof level === 'number' ? (
              <details>
                <summary>{assessmentLevels[level].label}</summary>
                <p>{assessment?.evidence}</p>
              </details>
            ) : 'Not assessed'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
