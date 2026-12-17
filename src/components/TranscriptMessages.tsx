import { messageLabels, preview, provenanceLabels, type Message } from '../lib/content';
import { displayDate } from '../lib/dates';
import { Markdown } from './Markdown';
import { MessageContent } from './MessageContent';

export function TranscriptMessages({ messages }: { messages: Message[] }) {
  return (
    <ol className="transcript">
      {messages.map((message, index) => (
        <li className={'message ' + message.role} key={message.id}>
          <header className="message-header">
            <span className="speaker"><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span> {message.role === 'tutor' ? 'Tutor' : 'You'}</span>
            <span>{messageLabels[message.kind]}</span>
            {message.date && <time dateTime={message.date}>{displayDate(message.date)}</time>}
          </header>
          {!preview && message.provenance !== 'verbatim' && (
            <p className="message-provenance">{provenanceLabels[message.provenance]}</p>
          )}
          <MessageContent message={message} />
          {message.diagram && (
            <figure className="diagram-replacement">
              <figcaption><strong>{message.diagram.title}</strong><span>Diagram description</span></figcaption>
              <Markdown>{message.diagram.description}</Markdown>
              {message.diagram.textRepresentation && <pre>{message.diagram.textRepresentation}</pre>}
            </figure>
          )}
        </li>
      ))}
    </ol>
  );
}
