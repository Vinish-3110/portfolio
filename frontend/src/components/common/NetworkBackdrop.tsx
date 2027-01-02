import React from 'react';

// Routes between servers, drawn behind the whole page in the dark theme.
const ROUTES = [
  'M-20 150 H150 L210 210 V400 L160 450 H-20',
  'M210 300 H300 L340 340 V620 L280 680 H-20',
  'M1460 110 H1290 L1230 170 V330 L1290 390 H1460',
  'M1230 250 H1130 L1090 290 V560 L1150 620 H1460',
  'M340 560 L420 640 V780 L480 840 H960 L1020 780 V700 L1090 630 V560',
];

const SIGNALS = [
  { route: 0, seconds: 11, delay: 0 },
  { route: 3, seconds: 13, delay: -5 },
  { route: 4, seconds: 16, delay: -9 },
];

const NODES = [
  [150, 150], [210, 300], [340, 480], [160, 450],
  [1290, 110], [1230, 250], [1090, 430], [1290, 390],
  [480, 840], [960, 840], [1150, 620],
];

export default function NetworkBackdrop() {
  return (
    <div className="network-backdrop" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
        {ROUTES.map((d) => <path key={d} d={d} className="network-route" />)}
        {SIGNALS.map(({ route, seconds, delay }) => (
          <path
            key={route}
            d={ROUTES[route]}
            pathLength={100}
            className="network-signal"
            style={{ animationDuration: `${seconds}s`, animationDelay: `${delay}s` }}
          />
        ))}
        {NODES.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x - 5} y={y - 5} width={10} height={10} rx={2.5} className="network-node" />
        ))}
      </svg>
    </div>
  );
}
