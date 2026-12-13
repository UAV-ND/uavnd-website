import React from 'react';
import { ArrowDown, ArrowUpRight, Drone, Trophy, Zap } from 'lucide-react';
import SectionHeader from './SectionHeader';
import FlightExperience from './FlightExperience';
import AigpExperience from './AigpExperience';
import aigpLogo from '../img/ai-gp-wordmark.svg';
import aimmLogo from '../img/aimm-icc.jpg';
import rtxLogo from '../img/rtx.png';

type Competition = {
  id: number;
  code: string;
  title: string;
  summary: string;
  description: string;
  icon: typeof Drone;
  logo?: { src: string; alt: string; width: number; height: number; layout?: 'wordmark' };
  technologies: string[];
  status: 'Active' | 'Research' | 'Returning' | 'Archived';
  statusLabel?: string;
  focus: string;
  result?: string;
  anchor?: string;
  link?: string;
  linkLabel?: string;
  featured?: boolean;
  experience?: React.ReactNode;
};

const Projects: React.FC = () => {
  const competitions: Competition[] = [
    {
      id: 5,
      code: 'RTX.27',
      title: '2027 RTX Autonomous Vehicle Competition',
      logo: { src: rtxLogo, alt: 'RTX logo', width: 3840, height: 2160 },
      summary: 'Timed autonomy under Raytheon sponsorship.',
      description:
        'Annual regional Raytheon-sponsored event where STEM students tackle timed autonomous vehicle challenges in friendly competition with other universities.',
      icon: Drone,
      technologies: ['Autonomous Vehicle', 'Computer Vision', 'AI/ML', 'Prediction Algorithms'],
      status: 'Active',
      focus: 'Perception → guidance → timed mission execution on a competitive course.',
      link: 'https://www.youtube.com/watch?v=TaiLjWskhFQ&t=7s',
      linkLabel: 'Watch the competition',
      anchor: 'rtx',
      featured: true,
    },
    {
      id: 6,
      code: 'AIMM.27',
      title: '2027 AIMM ICC Competition',
      logo: { src: aimmLogo, alt: 'AIMM ICC logo', width: 432, height: 432 },
      summary: 'Maritime maneuver and intercept challenge.',
      description:
        'Artificial Intelligence Maritime Maneuver Indiana Collegiate Challenge — developing innovative drone solutions for maritime scenarios including drone-vs-drone intercept with prediction algorithms.',
      icon: Drone,
      technologies: ['Python', 'Computer Vision', 'AI/ML', 'Prediction Algorithms'],
      status: 'Active',
      focus: 'Predictive intercept, maritime constraints, and resilient onboard decision-making.',
      result: 'AIMM ICC 2026: fastest mission completion time',
      link: 'https://www.trine.edu/innovation-one/aimm/index.aspx',
      linkLabel: 'Competition website',
      anchor: 'aimm',
    },
    {
      id: 1,
      code: 'AIGP',
      title: 'AI Grand Prix',
      logo: {
        src: aigpLogo,
        alt: 'AI Grand Prix wordmark',
        width: 530,
        height: 86,
        layout: 'wordmark',
      },
      summary: 'Zero-pilot racing for a global purse.',
      description:
        'Global autonomous drone racing competition founded by Anduril, challenging engineers to develop AI systems that pilot high-speed racing drones through dynamic courses with zero human control. UAV ND returns in 2027 to compete for the $500K prize pool.',
      icon: Zap,
      technologies: ['Autonomous Flight', 'AI/ML', 'Computer Vision', 'Python', 'Obstacle Avoidance'],
      status: 'Returning',
      statusLabel: 'Returning 2027',
      focus: 'High-speed perception loops and aggressive trajectory planning.',
      result: 'AI Grand Prix 2026: advanced to Virtual Qualifier 2',
      link: 'https://www.theaigrandprix.com/',
      linkLabel: 'Competition website',
      anchor: 'aigp',
      experience: <AigpExperience />,
    },
  ];

  const featured = competitions.find((c) => c.featured) ?? competitions[0];
  const rest = competitions.filter((c) => c.id !== featured.id);

  const getStatusClass = (status: Competition['status']) => {
    switch (status) {
      case 'Active':
        return 'status-active';
      case 'Research':
      case 'Returning':
        return 'status-research';
      default:
        return 'status-archived';
    }
  };

  return (
    <section id="competitions" className="grain bg-dark-surface">
      <div className="relative z-[2] section-padding pb-8 md:pb-10">
        <SectionHeader
          index="01"
          label="COMPETITIONS"
          title={
            <>
              Innovation
              <br />
              in flight.
            </>
          }
          description="From maritime intercept to autonomous racing — systems designed, built, and flown by undergraduates."
        />

        <div id={featured.anchor} className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-4">
            <span className="font-mono text-[11px] tracking-[1px] text-white/80">
              01 / {featured.code}
            </span>
            <span className="font-mono text-[10px] tracking-[1px] text-accent-light">
              CURRENT SEASON
            </span>
            <span
              className={`px-2.5 py-1 font-mono text-[10px] tracking-[0.8px] uppercase border ${getStatusClass(
                featured.status
              )}`}
            >
              {featured.statusLabel ?? featured.status}
            </span>
          </div>

          <div className="mb-3 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            {featured.logo && (
              <img
                src={featured.logo.src}
                alt={featured.logo.alt}
                width={featured.logo.width}
                height={featured.logo.height}
                className="h-auto w-32 max-w-full shrink-0 bg-white px-2 sm:w-40 lg:w-48"
                loading="lazy"
              />
            )}
            <h3 className="headline min-w-0 text-[clamp(28px,4vw,52px)] text-white">
              {featured.title}
            </h3>
          </div>
          <p className="font-mono text-[12px] tracking-[0.4px] text-accent-soft mb-3">
            {featured.summary}
          </p>
          {featured.result && (
            <p className="inline-flex items-center gap-2 border border-accent/40 bg-accent/10 px-3 py-2 mb-4 text-[14px] font-bold text-paper">
              <Trophy className="w-4 h-4 shrink-0 text-accent" aria-hidden="true" />
              {featured.result}
            </p>
          )}
          <p className="text-[14px] leading-[1.75] text-white/90 mb-5 max-w-[33rem]">
            {featured.description}
          </p>
          <p className="text-[14px] text-white/85 mb-5">
            2026 results:{' '}
            <a href="#aimm" className="text-paper font-bold underline decoration-accent/50 underline-offset-4 hover:decoration-accent transition-colors">AIMM ICC fastest mission</a>
            {' · '}
            <a href="#aigp" className="text-paper font-bold underline decoration-accent/50 underline-offset-4 hover:decoration-accent transition-colors">AI Grand Prix Virtual Qualifier 2</a>
          </p>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {featured.technologies.map((tech) => (
              <span
                key={tech}
                className="px-2 py-1 border border-white/20 font-mono text-[10px] tracking-[0.5px] text-white/85"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
            {featured.link && (
              <a
                href={featured.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] font-mono text-[11px] tracking-[1px] uppercase text-accent-soft hover:text-white transition-colors"
              >
                {featured.linkLabel ?? 'Competition website'}
                <ArrowUpRight className="ml-2 w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            <p className="font-mono text-[11px] text-white/55 m-0 max-w-md">
              {featured.focus}
            </p>
          </div>
        </div>
      </div>

      {/* Native flight-concept experience — full width, in-page (not iframe) */}
      <div className="relative z-[2] border-y border-line">
        <FlightExperience />
      </div>

      <div className="relative z-[2] section-padding pt-10 md:pt-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <p className="font-mono text-[10px] tracking-[1px] text-white/70 m-0">
            ADDITIONAL PROGRAMS · {String(rest.length).padStart(2, '0')}
          </p>
        </div>

        <div className="space-y-px border border-line bg-line">
          {rest.map((project, index) => {
            const Icon = project.icon;
            const isActive = project.status === 'Active';
            const reverse = index % 2 === 1;
            const hasWordmark = project.logo?.layout === 'wordmark';

            return (
              <article
                key={project.id}
                id={project.anchor}
                className={`grid grid-cols-1 lg:grid-cols-12 bg-ink ${
                  isActive ? 'bg-[#1f1c14]' : ''
                }`}
              >
                <div
                  className={`lg:col-span-7 p-6 md:p-8 lg:p-10 ${
                    reverse ? 'lg:order-2' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-[11px] tracking-[1px] text-white/80">
                        {String(index + 2).padStart(2, '0')} / {project.code}
                      </span>
                      {isActive && (
                        <span className="hidden sm:inline font-mono text-[10px] tracking-[1px] text-accent-light">
                          CURRENT SEASON
                        </span>
                      )}
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 font-mono text-[10px] tracking-[0.8px] uppercase border ${getStatusClass(
                        project.status
                      )}`}
                    >
                      {project.statusLabel ?? project.status}
                    </span>
                  </div>

                  <h3 className="headline text-[clamp(26px,3.4vw,40px)] text-white mb-3">
                    {project.title}
                  </h3>
                  <p className="font-mono text-[12px] tracking-[0.4px] text-accent-soft mb-4">
                    {project.summary}
                  </p>
                  {project.result && (
                    <p className="inline-flex items-center gap-2 border border-accent/40 bg-accent/10 px-3 py-2 mb-5 text-[14px] font-bold text-paper">
                      <Trophy className="w-4 h-4 shrink-0 text-accent" aria-hidden="true" />
                      {project.result}
                    </p>
                  )}
                  <p className="text-[14px] leading-[1.75] text-white/90 mb-6 max-w-[33rem]">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-1 border border-white/20 font-mono text-[10px] tracking-[0.5px] text-white/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center min-h-[44px] font-mono text-[11px] tracking-[1px] uppercase text-accent-soft hover:text-white transition-colors"
                    >
                      {project.linkLabel ?? 'Competition website'}
                      <ArrowUpRight className="ml-2 w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div
                  className={`lg:col-span-5 relative border-t lg:border-t-0 ${
                    reverse
                      ? 'lg:order-1 lg:border-r border-line'
                      : 'lg:border-l border-line'
                  } p-6 md:p-8 lg:p-10 flex flex-col justify-between lg:min-h-[220px] ${
                    isActive ? 'bg-[#2a2618]' : 'bg-[#141618]'
                  }`}
                >
                  {isActive && (
                    <span
                      className={`absolute top-0 bottom-0 w-[3px] bg-accent ${
                        reverse ? 'right-0' : 'left-0'
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  <div className={hasWordmark
                    ? 'flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5 lg:block'
                    : 'flex items-center gap-5 lg:block'}
                  >
                    {project.logo ? (
                      <img
                        src={project.logo.src}
                        alt={project.logo.alt}
                        width={project.logo.width}
                        height={project.logo.height}
                        className={`h-auto max-w-full shrink-0 lg:mb-6 ${hasWordmark
                          ? 'w-52 bg-[#dedede] px-3 py-3 sm:w-64 lg:w-72 lg:px-4 lg:py-4'
                          : 'w-20 rounded-full lg:w-36'}`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-12 h-12 border border-line flex items-center justify-center text-accent-light shrink-0 lg:mb-6">
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0">
                    <p className="font-mono text-[11px] tracking-[1px] text-white/70 mb-2 lg:mb-3">
                      MISSION FOCUS
                    </p>
                    <p className="text-[15px] leading-[1.6] text-white/95 max-w-sm">
                      {project.focus}
                    </p>
                    </div>
                  </div>


                </div>
                {project.experience}
              </article>
            );
          })}
        </div>

        <div className="mt-14 border border-line p-8 md:p-10 bg-arch-bg">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-3">OPEN BAY</p>
              <h3 className="headline text-[clamp(28px,4vw,42px)] text-white mb-3">Join a systems team.</h3>
              <p className="text-[14px] leading-[1.7] text-white/90 max-w-md m-0">
                No prior flight experience required. We train members across airframe, electronics, and autonomy.
              </p>
            </div>
            <a href="#join" className="btn-secondary self-start md:self-auto shrink-0">
              How to join
              <ArrowDown className="ml-2 w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
