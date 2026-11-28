import React from 'react';
import { Award, Handshake, Users, Briefcase } from 'lucide-react';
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
          label="PARTNERS"
          title={<>Partnering for<br />innovation.</>}
          description="Industry partners who advance UAV technology and the next generation of engineers."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line mb-14">
          {partnershipBenefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div key={benefit.title} className="bg-dark-surface p-7 hover:bg-[#24282a] transition-colors">
                <span className="font-mono text-[11px] text-white/90 block mb-4">
                  BEN.{String(index + 1).padStart(2, '0')}
                </span>
                <div className="w-11 h-11 border border-line flex items-center justify-center text-accent mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-[16px] font-bold text-paper mb-2 uppercase tracking-tight">{benefit.title}</h4>
                <p className="font-mono text-[12px] leading-[1.7] text-white/95">{benefit.description}</p>
              </div>
            );
          })}
        </div>

        <div className="border border-line p-8 md:p-10 bg-arch-bg flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-3">SPONSORSHIP</p>
            <h3 className="headline text-[clamp(28px,4vw,42px)] mb-3">Become a sponsor.</h3>
            <p className="text-[14px] text-white/95 max-w-md">
              Support the next generation of UAV engineers. Your partnership sustains innovation and education.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <a href="#contact" className="btn-primary">Contact Us</a>
            <a href="mailto:uavnd@nd.edu" className="btn-secondary">Email Partnership Team</a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Sponsors;
