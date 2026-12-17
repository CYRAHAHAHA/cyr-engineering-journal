import { useEffect, useId, useRef, useState } from 'react';
import { preview, type EducationalDiagram as Diagram } from '../lib/content';

const assets = preview
  ? import.meta.glob<string>('../../content/fixtures/assets/**/*.{svg,png,jpg,jpeg,webp}', { eager: true, import: 'default', query: '?url&no-inline' })
  : import.meta.glob<string>('../../content/assets/**/*.{svg,png,jpg,jpeg,webp}', { eager: true, import: 'default', query: '?url&no-inline' });
const assetRoot = preview ? '../../content/fixtures/' : '../../content/';
export function resolveEducationalAsset(path: string) {
  return assets[assetRoot + path.replace(/^\.\//, '')];
}

const mermaid = () => import('mermaid').then(({ default: renderer }) => renderer);
let renderId = 0;

export function EducationalDiagram({ diagram }: { diagram: Diagram }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const source = diagram.type === 'mermaid' ? diagram.source : undefined;
  const [rendered, setRendered] = useState<{ url?: string }>();
  useEffect(() => {
    if (source === undefined) return;
    let cancelled = false;
    let url: string | undefined;
    setRendered(undefined);
    const settings = window.matchMedia('(prefers-color-scheme: dark)');
    function draw() {
      return mermaid().then(async (renderer) => {
        if (cancelled) return;
        renderer.initialize({ startOnLoad: false, securityLevel: 'strict', htmlLabels: false, suppressErrorRendering: true, theme: settings.matches ? 'dark' : 'neutral' });
        const { svg } = await renderer.render('journal-diagram-' + ++renderId, source!);
        if (cancelled) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        setRendered({ url });
      }).catch(() => { if (!cancelled) setRendered({}); });
    }
    void draw();
    const updateTheme = () => { void draw(); };
    settings.addEventListener('change', updateTheme);
    return () => {
      cancelled = true;
      settings.removeEventListener('change', updateTheme);
      if (url) URL.revokeObjectURL(url);
    };
  }, [source]);

  const url = diagram.type === 'mermaid' ? rendered?.url : resolveEducationalAsset(diagram.src);
  const [failedUrl, setFailedUrl] = useState<string>();
  const imageUrl = url !== failedUrl ? url : undefined;
  return (
    <figure className="educational-diagram">
      <figcaption><strong>{diagram.title}</strong>{diagram.provenance === 'reconstructed' && <small>Reconstructed</small>}</figcaption>
      {imageUrl ? <>
        <button className="diagram-preview" type="button" aria-label={`Expand ${diagram.title}`} onClick={() => dialog.current?.showModal()}>
          <img src={imageUrl} alt={diagram.description || diagram.title} onError={() => setFailedUrl(imageUrl)} />
          <span>Expand diagram</span>
        </button>
        <dialog className="diagram-dialog" ref={dialog} aria-labelledby={titleId}>
          <header><strong id={titleId}>{diagram.title}</strong><form method="dialog"><button>Close</button></form></header>
          <img src={imageUrl} alt={diagram.description || diagram.title} />
          {diagram.description && <p>{diagram.description}</p>}
        </dialog>
      </> : <p role="status">{source !== undefined && !rendered ? 'Rendering diagram…' : 'Diagram unavailable.'}</p>}
      {diagram.description && <p>{diagram.description}</p>}
    </figure>
  );
}
