import React from 'react';
import { MapPin, Trophy } from 'lucide-react';
import membersPhoto from '../img/DSC00175.JPG';
import SectionHeader from './SectionHeader';
import UsFlag from './UsFlag';
import { LAB_ROOM, MEETING_ROOM } from '../data/meetings';

const About: React.FC = () => {
  const timeline: { year: string; title: string; description: string; result?: boolean }[] = [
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
      description: "Won fastest mission completion time at the 2026 AIMM ICC Competition",
      result: true
    },
    {
      year: "2026",
      title: "Anduril AI Grand Prix: VQ2",
      description: "Competed in the 2026 Anduril AI Grand Prix and advanced to Virtual Qualifier 2",
      result: true
    }
  ];

  return (
    <>
      {/* Warm-paper build / photo section */}
      <section id="about" className="section-padding workbench-section">
        <SectionHeader
          index="02"
          label="ABOUT"
          aside={<UsFlag className="block w-[180px] md:w-[clamp(260px,34vw,500px)] md:mt-[0.55vw] h-auto shadow-[0_1px_0_rgba(23,25,26,0.25)]" />}
          title={<>Every part.<br />One purpose.</>}
          light
        >
          <div className="max-w-[560px]">
            <div className="h-[2px] w-[45px] bg-workbench-ink mb-6" aria-hidden="true" />
            <div className="text-[clamp(20px,1.9vw,26px)] leading-[1.35] font-bold tracking-[-0.01em] text-workbench-ink mb-5">
              We are preparing the next generation of American engineers and building American strength in
              autonomous flight.
            </div>
            <div className="text-[16px] leading-[1.7] text-workbench-ink mb-3">
              To educate, inspire, and innovate at Notre Dame — preparing engineers through UAV design,
              construction, testing, and implementation.
            </div>
            <div className="text-[14px] leading-[1.7] text-workbench-muted">
              Hands-on design, fabrication, and flight testing — the real aircraft behind the flight simulation
              above.
            </div>
          </div>
        </SectionHeader>

        <figure className="m-0">
          <img
            src={membersPhoto}
            alt="UAV ND club members working on a drone airframe"
            className="w-full h-[300px] md:h-[520px] object-cover object-[center_45%] border-[6px] md:border-[9px] border-white saturate-[0.8]"
          />
          <figcaption className="font-mono text-[10px] tracking-[1px] mt-3.5 flex justify-between gap-4 text-workbench-muted">
            <span>FIG. 01 — TEAM + AIRFRAME</span>
            <span>FITZPATRICK HALL</span>
          </figcaption>
        </figure>
      </section>

      <section id="log" aria-label="Flight log" className="section-padding grain bg-ink">
        <div className="relative z-[2]">
          <SectionHeader
            index="03"
            label="LOG"
            title={<>Flight<br />log.</>}
            description="From the club's founding in 2021 to the 2026 competition season."
          />

          <ol className="list-none m-0 p-0">
            {timeline.map((item, index) => {
              const showYear = index === 0 || timeline[index - 1].year !== item.year;
              const isLast = index === timeline.length - 1;
              return (
                <li
                  key={`${item.year}-${item.title}`}
                  className="grid grid-cols-[64px_24px_minmax(0,1fr)] md:grid-cols-[150px_40px_minmax(0,1fr)]"
                >
                  <span
                    className={`font-display font-black tracking-headline leading-none text-[26px] md:text-[44px] pt-1 ${
                      item.result ? 'text-accent-soft' : 'text-paper'
                    }`}
                  >
                    {showYear ? item.year : <span className="sr-only">{item.year}</span>}
                  </span>
                  <span className="relative flex justify-center" aria-hidden="true">
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 w-px bg-line ${
                        index === 0 ? 'top-3' : 'top-0'
                      } ${isLast ? 'h-3' : 'bottom-0'}`}
                    />
                    <span
                      className={`relative mt-2 w-[10px] h-[10px] ${
                        item.result ? 'bg-accent' : 'bg-ink border border-paper/60'
                      }`}
                    />
                  </span>
                  <div className={`md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-8 ${isLast ? 'pb-0' : 'pb-8 md:pb-10'}`}>
                    <h3 className="flex items-center gap-2 text-[16px] md:text-[18px] font-bold text-paper mb-2 md:mb-0 pt-0.5">
                      {item.result && <Trophy className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />}
                      {item.title}
                    </h3>
                    <p className="font-mono text-[12px] leading-[1.7] text-white/90 m-0 pt-1">{item.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-14 border border-line p-8 bg-arch-bg grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-3">LOCATION</p>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-paper font-bold mb-1">University of Notre Dame</p>
                  <p className="font-mono text-[12px] text-white/90">Lab: {LAB_ROOM}</p>
                  <p className="font-mono text-[12px] text-white/90">Meetings: {MEETING_ROOM}</p>
                  <p className="font-mono text-[12px] text-white/90">Notre Dame, IN 46556</p>
                </div>
              </div>
            </div>
            <div>
              <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-3">GET INVOLVED</p>
              <p className="text-[14px] text-white/95 mb-4 max-w-sm">
                Students of every major and experience level are welcome.
              </p>
              <a href="#join" className="inline-flex items-center font-mono text-[11px] tracking-[1px] uppercase text-accent-soft hover:text-paper underline decoration-accent/40 underline-offset-4 transition-colors">
                How to join
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
