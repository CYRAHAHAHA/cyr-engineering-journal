import 'katex/dist/katex.min.css';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { CodeBlock } from './CodeBlock';
import { EducationalDiagram, resolveEducationalAsset } from './EducationalDiagram';

const remarkPlugins = [remarkGfm, remarkMath];
const rehypePlugins = [rehypeKatex];

export function Markdown({ children }: { children: string }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        skipHtml
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={{
          h1: ({ children }) => <h3>{children}</h3>,
          h2: ({ children }) => <h4>{children}</h4>,
          h3: ({ children }) => <h5>{children}</h5>,
          h4: ({ children }) => <h6>{children}</h6>,
          h5: ({ children }) => <p><strong>{children}</strong></p>,
          h6: ({ children }) => <p><strong>{children}</strong></p>,
          pre: ({ node, children }) => {
            const code = node?.children[0];
            if (code?.type !== 'element' || code.tagName !== 'code' || !code.children.every((child) => child.type === 'text')) {
              return <pre>{children}</pre>;
            }
            const source = code.children.map((child) => child.value).join('').replace(/\n$/, '');
            const classes = code.properties.className;
            const language = Array.isArray(classes)
              ? classes.find((name) => typeof name === 'string' && name.startsWith('language-'))?.toString().slice(9)
              : undefined;
            return language === 'mermaid'
              ? <EducationalDiagram diagram={{ id: 'markdown-mermaid', type: 'mermaid', title: 'Mermaid diagram', description: '', provenance: 'original', source }} />
              : <CodeBlock key={source} source={source} language={language} />;
          },
          p: ({ node, children }) => {
            const elements = node?.children.filter((child) => child.type !== 'text' || child.value.trim());
            const image = elements?.[0];
            if (elements?.length === 1 && image?.type === 'element' && image.tagName === 'img') {
              const { src, alt, title } = image.properties;
              if (typeof src === 'string' && resolveEducationalAsset(src)) {
                return <EducationalDiagram diagram={{ id: 'markdown-image', type: 'image', title: String(title ?? 'Image'), description: String(alt ?? ''), provenance: 'original', src }} />;
              }
            }
            return <p>{children}</p>;
          },
          table: ({ children }) => <div className="table-scroll" tabIndex={0} role="region" aria-label="Table"><table>{children}</table></div>,
          img: ({ alt, src }) => {
            const asset = typeof src === 'string' ? resolveEducationalAsset(src) : undefined;
            return asset ? <img src={asset} alt={alt ?? ''} loading="lazy" /> : <span>{alt || 'Image unavailable.'}</span>;
          },
        }}
      >{children}</ReactMarkdown>
    </div>
  );
}
