import React from 'react';
import { MEETINGS, MEETING_ROOM } from '../data/meetings';

// Line-art schematics in the Flight Line drawing style: hairline strokes in
// currentColor, one Runway Gold point per drawing.
const GOLD = '#D4AF37';

const ElectronicSchematic: React.FC = () => (
  <svg viewBox="0 0 240 120" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
    <rect x="92" y="32" width="56" height="56" />
    <rect x="104" y="44" width="32" height="32" strokeDasharray="3 3" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <line x1={100 + i * 13} y1="32" x2={100 + i * 13} y2="22" />
        <line x1={100 + i * 13} y1="88" x2={100 + i * 13} y2="98" />
        <line x1="92" y1={40 + i * 13} x2="82" y2={40 + i * 13} />
        <line x1="148" y1={40 + i * 13} x2="158" y2={40 + i * 13} />
      </g>
    ))}
    <polyline points="82,40 52,40 40,28 18,28" />
    <polyline points="82,79 60,79 48,94 20,94" />
    <polyline points="158,53 196,53 208,40 224,40" />
    <polyline points="158,79 188,79 200,98 222,98" />
    <rect x="12" y="24" width="8" height="8" />
    <rect x="14" y="90" width="8" height="8" />
    <rect x="222" y="94" width="8" height="8" />
    <rect x="222" y="36" width="8" height="8" fill={GOLD} stroke={GOLD} />
  </svg>
);

const VehicleSchematic: React.FC = () => (
  <svg viewBox="0 0 240 120" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
    {[
      [70, 24],
      [170, 24],
      [70, 96],
      [170, 96],
    ].map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <line x1="120" y1="60" x2={x} y2={y} />
        <circle cx={x} cy={y} r="20" strokeDasharray="2 3" />
        <circle cx={x} cy={y} r="4" />
      </g>
    ))}
    <rect x="108" y="48" width="24" height="24" fill="#17191a" />
    <line x1="120" y1="40" x2="120" y2="30" />
    <polyline points="115,35 120,28 125,35" />
    <rect x="116" y="56" width="8" height="8" fill={GOLD} stroke={GOLD} />
  </svg>
);

const SoftwareSchematic: React.FC = () => (
  <svg viewBox="0 0 240 120" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
    <path d="M18 98 C 60 96, 70 40, 112 52 S 170 92, 222 22" />
    <path d="M18 104 C 62 102, 74 50, 114 60 S 168 100, 222 32" strokeDasharray="3 4" opacity="0.6" />
    {[
      [18, 98],
      [70, 62],
      [112, 52],
      [164, 72],
    ].map(([x, y]) => (
      <rect key={`${x}-${y}`} x={x - 4} y={y - 4} width="8" height="8" fill="#17191a" />
    ))}
    <rect x="218" y="18" width="8" height="8" fill={GOLD} stroke={GOLD} />
    <circle cx="222" cy="22" r="13" strokeDasharray="2 3" />
  </svg>
);

const TEAMS = [
  {
    name: 'Electronic Systems',
    lines: ['Electronic', 'Systems'],
    schematic: ElectronicSchematic,
    description: 'Designing and building electronic systems, circuit boards, and hardware components for UAVs.',
    focus: ['Circuit boards', 'Electronics', 'Hardware'],
  },
  {
    name: 'Vehicle Systems',
    lines: ['Vehicle', 'Systems'],
    schematic: VehicleSchematic,
    description: 'Developing airframe design, propulsion systems, and mechanical components.',
    focus: ['Airframe', 'Propulsion', 'Mechanical'],
  },
  {
    name: 'Software Systems',
    lines: ['Software', 'Systems'],
    schematic: SoftwareSchematic,
    description: 'Creating flight control software, autonomous systems, and data processing applications.',
    focus: ['Flight control', 'Autonomy', 'Data processing'],
  },
];

const SystemsTeams: React.FC = () => (
  <div className="mb-14">
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
      <h3 className="headline text-[clamp(28px,4vw,42px)] m-0">
        Three teams.
        <br />
        One aircraft.
      </h3>
      <p className="text-[14px] leading-[1.7] text-white/90 max-w-[380px] m-0">
        Members build across three systems teams, each with its own weekly session in {MEETING_ROOM}.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-line border border-line">
      {TEAMS.map((team, index) => {
        const Schematic = team.schematic;
        const session = MEETINGS.find((m) => m.team === team.name);
        return (
          <article key={team.name} className="group bg-ink flex flex-col">
            <div className="flex items-center justify-between gap-3 px-6 pt-5 font-mono text-[11px] tracking-[1px] uppercase">
              <span className="text-white/80">SYS.{String(index + 1).padStart(2, '0')}</span>
              {session && (
                <span className="text-accent-soft">
                  {session.day} · {session.time}
                </span>
              )}
            </div>

            <div
              className="mx-6 mt-5 h-[128px] px-2 py-3 border border-line text-paper/45 group-hover:text-paper/80 transition-colors duration-300 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] bg-[length:12px_12px]"
            >
              <Schematic />
            </div>

            <div className="flex-1 flex flex-col px-6 pt-6 pb-7">
              <h4 className="font-display font-black uppercase tracking-headline leading-[0.95] text-[clamp(26px,2.4vw,34px)] text-paper m-0 mb-4">
                {team.lines[0]}
                <br />
                {team.lines[1]}
              </h4>
              <p className="text-[14px] leading-[1.7] text-white/90 m-0 mb-5">{team.description}</p>
              <ul className="mt-auto flex flex-wrap gap-1.5 list-none m-0 p-0">
                {team.focus.map((item) => (
                  <li
                    key={item}
                    className="px-2 py-1 border border-white/20 font-mono text-[11px] tracking-[0.5px] text-white/85"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        );
      })}
    </div>
  </div>
);

export default SystemsTeams;
