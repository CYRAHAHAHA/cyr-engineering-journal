import { lessons } from '../lib/content';

const definitions = [
  ['Concurrency', 'Multiple tasks make progress over overlapping periods of time.'],
  ['DHCP', 'Dynamic Host Configuration Protocol assigns network settings such as an IP address to a device.'],
  ['DNS', 'Domain Name System looks up records for domain names, including IP addresses.'],
  ['Durability', 'Committed changes survive failures such as a restart.'],
  ['HTTP', 'Hypertext Transfer Protocol defines how clients and servers exchange requests and responses.'],
  ['Index', 'A lookup structure that helps a database find rows without scanning the entire table.'],
  ['IP', 'Internet Protocol carries packets between networks using addresses.'],
  ['MAC address', 'A Media Access Control address identifies an interface on a local network.'],
  ['NAT', 'Network Address Translation rewrites IP addresses and often ports as packets cross a network boundary.'],
  ['OS', 'An operating system manages resources such as memory, CPU time and devices.'],
  ['Process', 'A running instance of a program with resources managed by the operating system.'],
  ['Runtime', 'The environment that executes a program and provides services while it runs.'],
  ['Transaction', 'A group of database operations that commit or roll back together.'],
];
const corpus = lessons.map(l => [l.title, ...l.topics, l.summary, ...l.messages.map(m => m.content)].join(' ')).join(' ');
const terms = definitions.filter(([term]) => new RegExp('\\b' + term + '(?:es|s)?\\b', 'i').test(corpus));

export function CheatSheet() {
  if (!terms.length) return null;
  return <details className="cheat">
    <summary>Cheat sheet · {terms.length} terms</summary>
    <dl>{terms.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
  </details>;
}
