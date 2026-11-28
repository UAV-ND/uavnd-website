import React from 'react';
import { Target, Award, MapPin } from 'lucide-react';
import membersPhoto from '../img/DSC00175.JPG';
import SectionHeader from './SectionHeader';

const About: React.FC = () => {
  const timeline = [
    {
      year: "2021",
      title: "Club Founded",
      description: "UAV ND was established by a passionate group of interdisciplinary engineering students"
    },
    {
      year: "2022",
      title: "First Sponsorship",
      description: "Established partnerships with Boeing"
    },
    {
      year: "2023",
      title: "First Competition",
      description: "Participated in our first national UAV competition"
    },
    {
      year: "2024",
      title: "First Fleet of Drones",
      description: "Built and assembled our first fleet of multi-purpose drones"
    },
    {
      year: "2025",
      title: "AI Integration",
      description: "Integrated machine learning into our flight control systems"
    },
    {
      year: "2026",
      title: "AIMM ICC Award",
      description: "Won fastest mission completion time at the 2026 AIMM ICC Competition"
    },
    {
      year: "2026",
      title: "Anduril AI Grand Prix",
      description: "Competed in the 2026 Anduril AI Grand Prix and advanced to Virtual Qualifier 2"
    }
  ];

  return (
    <>
      {/* Warm-paper build / photo section */}
      <section id="about" className="section-padding workbench-section">
        <SectionHeader
          index="03"
          label="THE BUILD"
          title={<>Every part.<br />One purpose.</>}
          description="Hands-on design, fabrication, and flight testing — the real aircraft behind the systems diagram."
          light
        />

        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-[8%] items-center">
          <figure className="relative m-0">
            <span
              className="absolute w-[35px] h-[50px] bg-accent left-[-8px] md:left-[-15px] top-[-12px] md:top-[-20px] -rotate-[9deg] z-[1]"
              aria-hidden="true"
            />
            <img
              src={membersPhoto}
              alt="UAV ND club members posing with a drone airframe in Fitzpatrick Hall"
              className="relative z-[2] w-full h-[360px] md:h-[530px] object-cover border-[6px] md:border-[9px] border-white saturate-[0.8]"
            />
            <figcaption className="font-mono text-[8px] md:text-[9px] tracking-[1px] mt-3.5 flex justify-between text-workbench-muted">
              <span>FIG. 02 — TEAM + AIRFRAME</span>
              <span>FITZPATRICK HALL</span>
            </figcaption>
          </figure>

          <div>
            <p className="font-mono text-[10px] text-workbench-muted tracking-[1px] mb-5">
              FIELD NOTES · UAV ND
            </p>
            <p className="text-[14px] leading-[1.8] text-workbench-muted max-w-[350px] mb-8">
              To educate, inspire, and innovate at Notre Dame — preparing engineers through UAV design,
              construction, testing, and implementation.
            </p>
            <div className="border-t border-[#17191a40] pt-5 grid gap-3 font-mono text-[11px] font-bold text-workbench-ink">
              <span>→ COLLABORATIVE LAB CULTURE</span>
              <span>→ COMPETITION-READY SYSTEMS</span>
              <span>→ INDUSTRY-ALIGNED SKILLS</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding grain bg-ink">
        <div className="relative z-[2]">
          <SectionHeader
            index="03B"
            label="MISSION"
            title={<>Connected<br />by design.</>}
            description="Mission, vision, and the milestones that shaped the team."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-line border border-line mb-14">
            <div className="bg-dark-surface p-8">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-11 h-11 border border-line flex items-center justify-center text-accent">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-paper uppercase tracking-tight">Mission</h3>
              </div>
              <p className="text-[14px] leading-[1.8] text-white/95">
                Educate, inspire, and innovate through hands-on UAV design, construction, testing, and
                implementation — a collaborative environment for cutting-edge aerospace work.
              </p>
            </div>
            <div className="bg-dark-surface p-8">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-11 h-11 border border-line flex items-center justify-center text-accent">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-paper uppercase tracking-tight">Vision</h3>
              </div>
              <p className="text-[14px] leading-[1.8] text-white/95">
                Become a leading student organization in UAV technology, recognized for innovative projects
                and alumni who lead in autonomous systems and aerospace engineering.
              </p>
            </div>
          </div>

          <p className="font-mono text-[11px] tracking-[1px] text-white/90 mb-6">LOG · MILESTONES</p>
          <div className="border border-line">
            {timeline.map((item) => (
              <div
                key={`${item.year}-${item.title}`}
                className="grid grid-cols-[72px_1fr] md:grid-cols-[100px_1fr_1.2fr] gap-4 md:gap-6 px-5 py-5 border-b border-line last:border-b-0 hover:bg-white/[0.02] transition-colors"
              >
                <span className="font-mono text-[11px] text-accent-soft">{item.year}</span>
                <h4 className="text-[14px] font-bold text-paper">{item.title}</h4>
                <p className="font-mono text-[12px] leading-[1.7] text-white/95 col-span-2 md:col-span-1">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-14 border border-line p-8 bg-arch-bg grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-3">LOCATION</p>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent mt-0.5" />
                <div>
                  <p className="text-paper font-bold mb-1">University of Notre Dame</p>
                  <p className="font-mono text-[12px] text-white/90">Fitzpatrick Hall of Engineering — A54</p>
                  <p className="font-mono text-[12px] text-white/90">Notre Dame, IN 46556</p>
                </div>
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-3">GET INVOLVED</p>
              <p className="text-[14px] text-white/95 mb-5 max-w-sm">
                Students from all engineering disciplines and experience levels are welcome.
              </p>
              <a href="#contact" className="btn-primary">Contact Us</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
