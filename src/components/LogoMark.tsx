const orbit = [
  'M13.9 60.3A37 37 0 1 1 84.3 65.9A35.3 35.3 0 1 0 13.9 60.3Z',
  'M77.5 76.8A37 37 0 0 1 25.7 79.9A75.3 75.3 0 0 0 77.5 76.8Z',
];
const blades = [
  'M50.0 -6.0Q21.7 62.5 20.0 95.0Q36.3 66.9 50.0 -6.0Z',
  'M50.0 -6.0Q63.7 66.9 80.0 95.0Q78.3 62.5 50.0 -6.0Z',
];
const axon = 'M-8.0 75.5Q42.5 64.0 108.0 35.5Q38.9 53.4 -8.0 75.5Z';
const cells = [
  [31.6, 61.8],
  [67.6, 49.4],
] as const;

export function LogoMark() {
  const holes = cells.map(([x, y]) => <circle key={x} cx={x} cy={y} r="7.6" fill="#000000" />);
  return (
    <svg className="logo-mark" viewBox="-10 -8 120 106" aria-hidden="true">
      <defs>
        <linearGradient id="logo-orbit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--sky)" />
          <stop offset="0.45" stopColor="var(--neon)" />
          <stop offset="1" stopColor="var(--main)" />
        </linearGradient>
        <linearGradient id="logo-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.1" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="var(--silver)" />
          <stop offset="0.95" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="logo-axon">
          <stop offset="0" stopColor="var(--neon)" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="var(--neon)" />
        </linearGradient>
        <radialGradient id="logo-cell">
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="var(--neon)" />
        </radialGradient>
        <mask id="logo-orbit-gap">
          <rect x="-20" y="-20" width="140" height="140" fill="#ffffff" />
          {[...blades, axon].map((path) => <path key={path} d={path} stroke="#000000" strokeWidth="4" />)}
          {holes}
        </mask>
        <mask id="logo-blade-gap">
          <rect x="-20" y="-20" width="140" height="140" fill="#ffffff" />
          <path d={axon} stroke="#000000" strokeWidth="4" />
          {holes}
        </mask>
        <mask id="logo-axon-gap">
          <rect x="-20" y="-20" width="140" height="140" fill="#ffffff" />
          {holes}
        </mask>
      </defs>
      <g fill="url(#logo-orbit)" mask="url(#logo-orbit-gap)">
        {orbit.map((path) => <path key={path} d={path} />)}
      </g>
      <g fill="url(#logo-steel)" mask="url(#logo-blade-gap)">
        {blades.map((path) => <path key={path} d={path} />)}
      </g>
      <path d={axon} fill="url(#logo-axon)" mask="url(#logo-axon-gap)" />
      {cells.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="url(#logo-cell)" />)}
    </svg>
  );
}
