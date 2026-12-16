import 'katex/dist/katex.min.css';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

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
          table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
          img: ({ alt }) => <span>{alt ? 'Image description: ' + alt : '[Image]'}</span>,
        }}
      >{children}</ReactMarkdown>
    </div>
  );
}
