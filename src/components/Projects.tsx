import React from 'react';
import { ArrowRight, Drone, Wifi, Shield, Zap } from 'lucide-react';
import SectionHeader from './SectionHeader';

const Projects: React.FC = () => {
  const projects = [
    {
      id: 1,
      title: "AI Grand Prix",
      description: "Global autonomous drone racing competition founded by Anduril, challenging engineers to develop AI systems that pilot high-speed racing drones through dynamic courses with zero human control. Competing for a $500K prize pool.",
      icon: Zap,
      technologies: ["Autonomous Flight", "AI/ML", "Computer Vision", "Python", "Obstacle Avoidance"],
      status: "Archived",
      link: "https://www.theaigrandprix.com/"
    },
    {
      id: 2,
      title: "Drone Evader vs. Pursuer",
      description: "Advanced drone interception system where one drone evades while another pursues using sophisticated prediction algorithms and real-time tracking.",
      icon: Shield,
      technologies: ["Prediction Algorithms", "Real-time Tracking", "Intercept Systems", "Evasion Tactics"],
      status: "Research",
    },
    {
      id: 3,
      title: "Swarming & Autonomy",
      description: "Advanced formation flying with obstacle avoidance, search-and-rescue grid sweeps, and dynamic perimeter patrol using autonomous drone coordination.",
      icon: Zap,
      technologies: ["Formation Flying", "Obstacle Avoidance", "Autonomous Navigation", "Grid Search"],
      status: "Research",
    },
    {
      id: 4,
      title: "Networking & Resilience",
      description: "Mesh relay chains, redundant control systems, and adaptive communication routing for robust drone fleet operations in challenging environments.",
      icon: Wifi,
      technologies: ["Mesh Networking", "Redundant Control", "Adaptive Routing", "Fleet Management"],
      status: "Research",
    },
    {
      id: 5,
      title: "2027 RTX Autonomous Vehicle Competition",
      description: "Annual regional Raytheon-sponsored event where STEM students tackle timed autonomous vehicle challenges in friendly competition with other universities.",
      icon: Drone,
      technologies: ["Autonomous Vehicle", "Computer Vision", "AI/ML", "Prediction Algorithms"],
      status: "Active",
      link: "https://www.youtube.com/watch?v=TaiLjWskhFQ&t=7s"
    },
    {
      id: 6,
      title: "2027 AIMM ICC Competition",
      description: "Artificial Intelligence Maritime Maneuver Indiana Collegiate Challenge - developing innovative drone solutions for maritime scenarios including drone-vs-drone intercept with prediction algorithms.",
      icon: Drone,
      technologies: ["Python", "Computer Vision", "AI/ML", "Prediction Algorithms"],
      status: "Active",
      link: "https://www.trine.edu/innovation-one/aimm/index.aspx"
    },
  ];

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Active':
        return 'status-active';
      case 'Research':
      case 'Development':
        return 'status-research';
      default:
        return 'status-archived';
    }
  };

  const sorted = [...projects].sort((a, b) => {
    if (a.status === 'Active' && b.status !== 'Active') return -1;
    if (a.status !== 'Active' && b.status === 'Active') return 1;
    return 0;
  });

  return (
    <section id="competitions" className="section-padding grain bg-dark-surface">
      <div className="relative z-[2]">
        <SectionHeader
          index="01"
          label="COMPETITIONS"
          title={<>Innovation<br />in flight.</>}
          description="From autonomous swarms to competitive racing — systems designed, built, and flown by undergraduates."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line border border-line">
          {sorted.map((project, index) => {
            const Icon = project.icon;
            const isActive = project.status === 'Active';
            return (
              <article
                key={project.id}
                className={`group relative p-6 md:p-7 min-h-[280px] transition-colors duration-300 ${
                  isActive ? 'bg-[#2a2618]' : 'bg-ink hover:bg-[#24282a]'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-accent" aria-hidden="true" />
                )}

                <div className="flex items-start justify-between mb-5">
                  <span className="font-mono text-[11px] text-white/90 tracking-[1px]">
                    SYS.{String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={`px-2.5 py-1 font-mono text-[9px] tracking-[0.8px] uppercase border ${getStatusClass(project.status)}`}>
                    {project.status}
                  </span>
                </div>

                <div className="w-12 h-12 border border-line flex items-center justify-center mb-5 text-accent-light">
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="text-[15px] md:text-[17px] font-bold text-white mb-3 leading-snug group-hover:text-accent-light transition-colors">
                  {project.title}
                </h3>
                <p className="font-mono text-[12px] leading-[1.7] text-white/95 mb-5">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-1 border border-white/25 font-mono text-[10px] tracking-[0.5px] text-white/90"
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
                    className="inline-flex items-center font-mono text-[10px] tracking-[1px] uppercase text-accent-soft hover:text-white transition-colors"
                  >
                    Visit {project.title} competition
                    <ArrowRight className="ml-2 w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </article>
            );
          })}
        </div>

        <div className="mt-14 border border-line p-8 md:p-10 bg-arch-bg">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-3">OPEN BAY</p>
              <h3 className="headline text-[clamp(28px,4vw,42px)] text-white mb-3">Join a build cell.</h3>
              <p className="text-[13px] leading-[1.7] text-white/90 max-w-md">
                No prior flight experience required. We train members across airframe, electronics, and autonomy.
              </p>
            </div>
            <a href="#contact" className="btn-primary self-start">
              Get Involved
              <ArrowRight className="ml-2 w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
