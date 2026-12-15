import React from 'react';
import { Award, Handshake, Users, Briefcase, Mail } from 'lucide-react';
import enochImage from '../img/enoch.png';
import SectionHeader from './SectionHeader';

const Sponsors: React.FC = () => {
  const partnershipBenefits = [
    {
      icon: Users,
      title: "Talent Pipeline",
      description: "Direct access to top engineering students for internships and full-time positions"
    },
    {
      icon: Briefcase,
      title: "Industry Projects",
      description: "Collaborate on real-world UAV projects and cutting-edge research initiatives"
    },
    {
      icon: Award,
      title: "Brand Recognition",
      description: "Showcase your company's commitment to aerospace education and innovation"
    },
    {
      icon: Handshake,
      title: "Networking",
      description: "Connect with faculty, students, and industry professionals at exclusive events"
    }
  ];

  return (
    <section id="sponsors" className="section-padding grain bg-ink">
      <div className="relative z-[2]">
        <SectionHeader
          index="05"
          label="SPONSORS"
          title={<>Partnering for<br />innovation.</>}
          description="What partnering with UAV ND offers your engineering and recruiting teams."
        />

        <div
          id="partner"
          className="border border-line p-8 md:p-12 bg-arch-bg flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10 mb-14"
        >
          <div className="max-w-xl">
            <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-3">SPONSORSHIP</p>
            <h3 className="headline text-[clamp(32px,4.4vw,52px)] mb-5">Become a sponsor.</h3>
            <p className="text-[17px] leading-[1.6] text-white/95 mb-3">
              Support the next generation of UAV engineers. Your partnership sustains innovation and education.
            </p>
            <p className="text-[15px] leading-[1.7] text-white/80 mb-8">
            </p>

            <div className="flex items-center gap-4 border border-line bg-ink/60 p-4 sm:pr-6 w-full sm:w-fit">
              <img
                src={enochImage}
                alt="Enoch H. Lee"
                className="w-14 h-14 object-cover border border-line shrink-0 saturate-[0.9]"
              />
              <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-[1px] uppercase text-white/70 mb-1">Talk to</p>
                <p className="text-[16px] font-bold text-paper leading-tight m-0">Enoch H. Lee</p>
                <p className="text-[13px] text-white/80 mt-0.5 mb-1">Director of Growth &amp; Expansion</p>
                <a
                  href="mailto:elee26@nd.edu?subject=UAV%20ND%20sponsorship"
                  className="inline-flex items-center gap-1.5 font-mono text-[12px] text-accent-soft hover:text-paper transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  elee26@nd.edu
                </a>
              </div>
            </div>

            <p className="font-mono text-[12px] text-white/75 mt-5 mb-0">
              See the proof:{' '}
              <a href="#log" className="text-accent-soft hover:text-paper underline decoration-accent/40 underline-offset-4 transition-colors">competition results</a>
              {' · '}
              <a href="#outcomes" className="text-accent-soft hover:text-paper underline decoration-accent/40 underline-offset-4 transition-colors">where alumni work</a>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:w-[240px]">
            <a href="#contact-form" data-contact-topic="sponsorship" className="btn-primary">Partner with us</a>
            <a href="mailto:elee26@nd.edu?subject=UAV%20ND%20sponsorship" className="btn-secondary">Email Enoch</a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line">
          {partnershipBenefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="group bg-dark-surface p-7 md:p-8 flex flex-col hover:bg-[#1f2325] transition-colors duration-300"
              >
                <div className="w-12 h-12 border border-accent/35 bg-accent/10 flex items-center justify-center text-accent mb-6 group-hover:bg-accent/20 transition-colors">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-[19px] font-bold text-paper mb-3 uppercase tracking-tight leading-tight">{benefit.title}</h3>
                <p className="text-[15px] leading-[1.65] text-white/80 m-0">{benefit.description}.</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Sponsors;
