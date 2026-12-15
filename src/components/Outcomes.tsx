import React from 'react';
import boeingLogo from '../img/boeing.jpg';
import lockheedLogo from '../img/lm.png';
import andurilLogo from '../img/Anduril_Logo_UAS_53b9c9ea1c.jpg';
import pgLogo from '../img/procter-Gamble-0٣-scaled.jpg';
import SectionHeader from './SectionHeader';

const Outcomes: React.FC = () => {
  const alumniCompanies = [
    {
      name: "Boeing",
      logo: boeingLogo,
      industry: "Aerospace",
    },
    {
      name: "Lockheed Martin",
      logo: lockheedLogo,
      industry: "Aerospace & defense",
    },
    {
      name: "Anduril Industries",
      logo: andurilLogo,
      industry: "Defense technology",
      // The source image has wide margins; scale it to match the other plates.
      logoClass: "scale-[1.9]",
    },
    {
      name: "Procter & Gamble",
      logo: pgLogo,
      industry: "Consumer goods",
    }
  ];

  return (
    <section id="outcomes" className="section-padding grain bg-dark-surface">
      <div className="relative z-[2]">
        <SectionHeader
          index="06"
          label="OUTCOMES"
          title={<>Where alumni<br />soar.</>}
          description="Graduates bring what they built at UAV ND to leaders in aerospace, defense and industry."
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line border border-line mb-14">
          {alumniCompanies.map((company) => (
            <div
              key={company.name}
              className="group bg-ink p-5 md:p-7 flex flex-col hover:bg-[#1f2325] transition-colors duration-300"
            >
              <div className="bg-white h-[96px] md:h-[112px] flex items-center justify-center px-5 py-4 mb-5 overflow-hidden">
                <img
                  src={company.logo}
                  alt={`${company.name} logo`}
                  className={`max-h-full max-w-full object-contain ${company.logoClass ?? ''}`}
                />
              </div>
              <h3 className="text-[16px] md:text-[17px] font-bold text-paper leading-tight m-0 mb-1.5">
                {company.name}
              </h3>
              <p className="font-mono text-[11px] tracking-[1px] uppercase text-white/60 m-0">{company.industry}</p>
            </div>
          ))}
        </div>

        <div className="border border-line p-8 md:p-12 bg-arch-bg flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div>
            <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-3">FOR SPONSORS</p>
            <h3 className="headline text-[clamp(32px,4.4vw,52px)] mb-5">Back the next roster.</h3>
            <p className="text-[17px] leading-[1.6] text-white/95 max-w-xl m-0">
              The engineers who went on to these companies trained here. Meet the members building now, or partner with the club.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a href="#contact-form" data-contact-topic="sponsorship" className="btn-primary">Partner with us</a>
            <a href="#team" className="btn-secondary">Meet Current Members</a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Outcomes;
