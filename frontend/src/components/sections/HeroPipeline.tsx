import React from 'react';
import { Cloud, Code2, Container, Globe, ListChecks } from 'lucide-react';

const STEPS = [
  { name: 'Code', detail: 'Next.js, Node.js, Python', Icon: Code2 },
  { name: 'Test', detail: 'Lint, types, unit tests', Icon: ListChecks },
  { name: 'Build', detail: 'Docker images', Icon: Container },
  { name: 'Deploy', detail: 'GitLab CI/CD to AWS', Icon: Cloud },
  { name: 'Live', detail: 'HTTPS, health checks', Icon: Globe },
];

export default function HeroPipeline() {
  return (
    <ol className="hero-pipeline" aria-label="How I ship: from code to live">
      {STEPS.map(({ name, detail, Icon }, index) => (
        <li key={name} className="pipeline-step" style={{ '--step': index } as React.CSSProperties}>
          <span className="pipeline-icon"><Icon size={18} aria-hidden="true" /></span>
          <span className="pipeline-name">{name}</span>
          <span className="pipeline-detail">{detail}</span>
        </li>
      ))}
    </ol>
  );
}
