import { Fragment } from 'react';
import type { Message } from '../lib/content';
import { EducationalDiagram } from './EducationalDiagram';
import { Markdown } from './Markdown';

export function MessageContent({ message }: { message: Message }) {
  if (!message.diagrams?.length) return <Markdown>{message.content}</Markdown>;

  const remaining = new Map(message.diagrams.map((diagram) => [diagram.id, diagram]));
  const parts = [];
  const markdown: string[] = [];
  let fence: string | undefined;
  for (const line of message.content.split('\n')) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
    }
    const id = !fence ? line.trim().match(/^\[\[diagram:([\w-]+)\]\]$/)?.[1] : undefined;
    const diagram = id ? remaining.get(id) : undefined;
    if (!diagram) {
      markdown.push(line);
      continue;
    }
    parts.push({ text: markdown.join('\n'), diagram });
    markdown.length = 0;
    remaining.delete(diagram.id);
  }

  return <>
    {parts.map(({ text, diagram }) => <Fragment key={diagram.id}>
      {text.trim() && <Markdown>{text}</Markdown>}
      <EducationalDiagram diagram={diagram} />
    </Fragment>)}
    {markdown.join('\n').trim() && <Markdown>{markdown.join('\n')}</Markdown>}
    {[...remaining.values()].map((diagram) => <EducationalDiagram key={diagram.id} diagram={diagram} />)}
  </>;
}
